import { useEffect, useState, useRef } from "react";
import { getErrorMessage } from "../lib/httpError";
import { useParams, useNavigate } from "react-router-dom";
import { Client, type IMessage } from "@stomp/stompjs";
import { useAuthStore } from "../store/useAuthStore";
import { Typography } from "../components/ui/Typography";
import { Input } from "../components/ui/Input";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { api, get, getCsrfToken, uploadFile } from "../lib/api";
import { useQuery } from "@tanstack/react-query";
import type { Servico } from "../types/api";
import { terminalServiceStatuses } from "../lib/serviceStatus";
import { Avatar } from "../components/ui/Avatar";
import { toast } from "react-hot-toast";
import { motion } from "framer-motion";
import {
  OUTGOING_MESSAGE_META_STYLE,
  OUTGOING_MESSAGE_STYLE,
} from "../lib/chatPresentation";

interface ChatMessage {
  id: number;
  remetente: string;
  conteudo: string;
  // RESUMO: resumo automático do pedido; SISTEMA: avisos (ex.: cancelamento)
  tipo: "TEXTO" | "IMAGEM" | "RESUMO" | "SISTEMA";
  urlArquivo?: string;
  dataEnvio: string;
}

// WebSocket na mesma origem: o nginx (produção) ou o proxy do Vite (dev) repassa para a API.
const stompConfig = {
  brokerURL: `${window.location.protocol === "https:" ? "wss" : "ws"}://${window.location.host}/buildrun-livechat-websocket`,
  reconnectDelay: 5000,
};

export function ChatPage() {
  const { servicoId } = useParams<{ servicoId: string }>();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const stompClientRef = useRef<Client | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (servicoId) {
      api
        .get<ChatMessage[]>(`/chat/historico/${servicoId}`)
        .then((res) => setMessages(res.data))
        .catch(() => toast.error("Erro ao carregar histórico."));
    }
  }, [servicoId]);

  const { data: servico } = useQuery({
    queryKey: ["servico", servicoId],
    queryFn: () => get<Servico>(`/servicos/${servicoId}`),
    enabled: !!servicoId,
    refetchInterval: 15_000,
  });
  const isClosed = !!servico && terminalServiceStatuses.includes(servico.statusServico);
  const isCliente = user?.role === "cliente";
  const otherPartyName = isCliente ? servico?.trabalhadorNome : servico?.cliente?.nome;
  const otherPartyAvatar = isCliente ? servico?.trabalhadorAvatarUrl : servico?.cliente?.avatarUrl;

  useEffect(() => {
    if (!user || !servicoId) return;
    const client = new Client(stompConfig);
    // O CSRF vai nos headers do CONNECT; pega o token na hora porque ele pode ter sido renovado.
    client.beforeConnect = async () => {
      client.connectHeaders = { "X-XSRF-TOKEN": getCsrfToken() ?? "" };
    };
    stompClientRef.current = client;

    client.onConnect = () => {
      setIsConnected(true);
      client.subscribe(`/topics/chat/${servicoId}`, (msg: IMessage) => {
        const newMessage: ChatMessage = JSON.parse(msg.body);
        setMessages((prev) => [...prev, newMessage]);
      });
    };
    client.onWebSocketError = () => setIsConnected(false);
    client.activate();

    // Aba escondida: desconecta para o usuário voltar a receber notificação.
    // Quando volta, recarrega o histórico (pode ter chegado mensagem) e reconecta.
    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        void client.deactivate();
        setIsConnected(false);
      } else if (!client.active) {
        api
          .get<ChatMessage[]>(`/chat/historico/${servicoId}`)
          .then((res) => setMessages(res.data))
          .catch(() => undefined);
        client.activate();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      client.deactivate();
      setIsConnected(false);
    };
  }, [user, servicoId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "start",
    });
  }, [messages]);

  const handleSendMessage = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim() || !isConnected) return;

    if (stompClientRef.current) {
      stompClientRef.current.publish({
        destination: `/app/chat/${servicoId}`,
        body: JSON.stringify({
          servicoId,
          user: user?.nome,
          message: inputText,
          type: "TEXTO",
        }),
      });
      setInputText("");
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    const toastId = toast.loading("Enviando imagem...");

    try {
      const url = await uploadFile(file);
      if (stompClientRef.current) {
        stompClientRef.current.publish({
          destination: `/app/chat/${servicoId}`,
          body: JSON.stringify({
            servicoId,
            user: user?.nome,
            message: "Imagem enviada",
            type: "IMAGEM",
            fileUrl: url,
          }),
        });
      }
      toast.success("Enviado!", { id: toastId });
    } catch (error) {
      toast.error(getErrorMessage(error, "Não foi possível enviar a imagem."), { id: toastId });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="mx-auto flex h-[calc(100dvh-11rem-env(safe-area-inset-bottom))] min-h-[20rem] w-full max-w-4xl flex-1 flex-col lg:h-[calc(100dvh-10rem)]">
      {/* Header do Chat */}
      <div className="mb-3 flex shrink-0 items-center justify-between rounded-xl border border-white/10 bg-dark-surface/80 p-3 shadow-lg backdrop-blur-md sm:mb-4 sm:p-4">
        <div className="flex min-w-0 items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            aria-label="Voltar para a tela anterior"
            className="flex min-h-11 shrink-0 items-center text-sm font-semibold text-dark-subtle transition-colors hover:text-white"
          >
            ← Voltar
          </button>
          <Avatar
            src={otherPartyAvatar ?? undefined}
            name={otherPartyName ?? undefined}
            className="h-11 w-11 shrink-0 rounded-full border border-white/10"
          />
          <div className="min-w-0">
            <Typography as="h2" className="truncate !text-base font-bold sm:!text-lg">
              {otherPartyName ?? `Chat do Serviço #${servicoId}`}
            </Typography>
            {servico?.titulo && (
              <p className="truncate text-xs text-dark-subtle">
                {isCliente ? "Profissional" : "Cliente"} · {servico.titulo}
              </p>
            )}
            <span
              className={`text-xs flex items-center gap-1 ${
                isConnected ? "text-accent" : "text-red-500"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isConnected ? "bg-accent animate-pulse" : "bg-red-500"
                }`}
              />
              {isConnected ? "Online" : "Reconectando..."}
            </span>
          </div>
        </div>
      </div>

      {/* Área de Mensagens */}
      <Card className="min-h-0 flex-1 space-y-4 overflow-y-auto border-white/5 bg-dark-background/40 p-3 sm:p-6">
        {messages.map((msg, idx) => {
          if (msg.tipo === "RESUMO") {
            return (
              <div key={msg.id || idx} className="flex justify-center">
                <div className="w-full max-w-xl rounded-2xl border border-accent/40 bg-accent/5 p-4 text-sm shadow-md">
                  <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-accent">
                    Resumo do pedido
                  </p>
                  <p className="whitespace-pre-line break-words leading-relaxed text-dark-text">
                    {msg.conteudo.replace(/^Resumo do pedido\n/, "")}
                  </p>
                </div>
              </div>
            );
          }
          if (msg.tipo === "SISTEMA") {
            return (
              <div key={msg.id || idx} className="flex justify-center">
                <p className="max-w-xl rounded-full border border-white/10 bg-dark-surface px-4 py-2 text-center text-xs text-dark-subtle">
                  {msg.conteudo}
                </p>
              </div>
            );
          }
          const isMe = msg.remetente === user?.nome;
          return (
            <motion.div
              key={msg.id || idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${isMe ? "justify-end" : "justify-start"}`}
            >
              <div
                style={isMe ? OUTGOING_MESSAGE_STYLE : undefined}
                className={`max-w-[85%] rounded-2xl p-3 text-sm shadow-md sm:max-w-[60%] sm:p-4 sm:text-base ${
                  isMe
                    ? "rounded-tr-none"
                    : "bg-dark-surface text-dark-text rounded-tl-none border border-white/10"
                }`}
              >
                {!isMe && (
                  <p className="text-xs text-accent font-bold mb-1">
                    {msg.remetente}
                  </p>
                )}

                {msg.tipo === "IMAGEM" ? (
                  <img
                    src={msg.urlArquivo}
                    alt="Anexo"
                    className="max-h-60 w-full cursor-pointer rounded-lg object-cover hover:opacity-90"
                    onClick={() => window.open(msg.urlArquivo, "_blank")}
                  />
                ) : (
                  <p className="break-words leading-relaxed">{msg.conteudo}</p>
                )}

                <p
                  style={isMe ? OUTGOING_MESSAGE_META_STYLE : undefined}
                  className={`text-[10px] mt-2 text-right ${
                    isMe ? "" : "text-dark-subtle"
                  }`}
                >
                  {new Date(msg.dataEnvio).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </motion.div>
          );
        })}
        <div ref={messagesEndRef} />
      </Card>

      {isClosed && (
        <p className="mt-3 rounded-xl border border-white/10 bg-dark-surface p-3 text-center text-sm text-dark-subtle">
          Este serviço foi {servico?.statusServico === "CANCELADO" ? "cancelado" : "encerrado"}
          {servico?.motivoCancelamento ? ` — ${servico.motivoCancelamento}` : ""}. A conversa fica
          disponível apenas para consulta.
        </p>
      )}

      {/* Campo de mensagem */}
      <div className={`${isClosed ? "hidden" : "flex"} mt-3 shrink-0 items-center gap-1 rounded-xl border border-primary/20 bg-dark-surface p-1.5 shadow-lg sm:mt-4 sm:gap-2 sm:p-2`}>
        <label
          className={`shrink-0 cursor-pointer rounded-full p-2.5 text-dark-subtle transition-colors hover:bg-white/5 hover:text-accent sm:p-3 ${
            isUploading ? "opacity-50 cursor-not-allowed" : ""
          }`}
        >
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageUpload}
            disabled={!isConnected || isUploading}
          />
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="w-6 h-6"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
            />
          </svg>
        </label>

        <div className="min-w-0 flex-1">
          <Input
            label=""
            name="chat"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
            placeholder="Digite sua mensagem..."
            className="border-none bg-transparent px-0 !shadow-none focus:ring-0"
            disabled={!isConnected}
            autoComplete="off"
          />
        </div>

        <Button
          onClick={() => handleSendMessage()}
          disabled={!isConnected || !inputText.trim()}
          aria-label="Enviar mensagem"
          title="Enviar mensagem"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-primary to-primary-hover !p-0 text-slate-50 shadow-glow-primary sm:h-12 sm:w-12"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="h-5 w-5 shrink-0 translate-x-0.5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 12 3.269 3.126A59.768 59.768 0 0 1 21.485 12 59.77 59.77 0 0 1 3.27 20.876L5.999 12Zm0 0h7.5"
            />
          </svg>
        </Button>
      </div>
    </div>
  );
}
