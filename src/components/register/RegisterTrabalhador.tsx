import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { PasswordInput } from "../ui/PasswordInput";
import { Typography } from "../ui/Typography";
import { Textarea } from "../ui/Textarea"; // <--- Importado
import { AddressForm } from "./AddressForm";
import { ImageUpload } from "../ui/ImageUpload";
import { useAuthStore } from "../../store/useAuthStore";
import { api, ensureCsrfToken, refreshCsrfToken, uploadFile } from "../../lib/api";
import {
  allServicosList,
  formatTipoServico,
  type TipoServico,
} from "../../types/api";
import { toast } from "react-hot-toast";
import { getErrorMessage } from "../../lib/httpError";
import { Select } from "../ui/Select";
import { LegalConsentFields } from "../../features/legal/LegalConsentFields";
import type { LegalConsentState } from "../../features/legal/legalConsent";
import {
  loadLegalStatus,
  type LegalAcceptancePayload,
} from "../../features/legal/legalAcceptanceApi";
import { PasswordStrengthMeter } from "../../features/auth/PasswordStrengthMeter";
import { validateProfessionalPersonalData } from "./personalDataValidation";
import { professionalPostRegistrationPath } from "../../lib/professionalNavigation";
import {
  criarServicoOferecido,
  formatPreco,
  type ServicoOferecidoInput,
} from "../../lib/servicosOferecidos";

const emptyCustomService = { titulo: "", descricao: "", preco: "", tipoServico: "" as TipoServico | "" };
const customInputClass =
  "w-full rounded-xl border border-white/10 bg-dark-background/60 p-3 text-sm text-dark-text outline-none focus:border-primary";

const emptyConsent: LegalConsentState = {
  termsAccepted: false,
  privacyAccepted: false,
  adultConfirmed: false,
};

const formatTelefone = (v: string) =>
  v
    .replace(/\D/g, "")
    .replace(/^(\d{2})(\d{5})(\d{4})$/, "($1) $2-$3")
    .slice(0, 15);

export function RegisterTrabalhador() {
  const navigate = useNavigate();
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  // Serviços criados pelo próprio profissional (além das categorias fixas).
  // São salvos logo depois que a conta é criada, porque a API exige login.
  const [servicosProprios, setServicosProprios] = useState<ServicoOferecidoInput[]>([]);
  const [customService, setCustomService] = useState(emptyCustomService);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const { login, updateUser, setLegalStatus, setLegalCheckState } = useAuthStore();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [legalConsent, setLegalConsent] = useState(emptyConsent);
  const [legalAcceptance, setLegalAcceptance] = useState<LegalAcceptancePayload | null>(null);

  const [data, setData] = useState({
    avatarUrl: "",
    nome: "",
    email: "",
    telefone: "",
    senha: "",
    endereco: {
      rua: "",
      numero: "",
      bairro: "",
      cidade: "",
      estado: "",
      cep: "",
    },
    habilidades: [] as TipoServico[],
    servicoPrincipal: "" as TipoServico | "",
    // Novos campos no estado:
    disponibilidade: "",
    sobre: "",
  });

  const updateData = <K extends keyof typeof data>(
    field: K,
    value: (typeof data)[K],
  ) =>
    setData((prev) => ({ ...prev, [field]: value }));
  const updateAddress = (field: string, value: string) =>
    setData((prev) => ({
      ...prev,
      endereco: { ...prev.endereco, [field]: value },
    }));

  const toggleService = (service: TipoServico) => {
    setData((prev) => {
      const exists = prev.habilidades.includes(service);
      const newSkills = exists
        ? prev.habilidades.filter((s) => s !== service)
        : [...prev.habilidades, service];
      const newPrincipal =
        prev.servicoPrincipal === service && exists
          ? ""
          : prev.servicoPrincipal;
      return {
        ...prev,
        habilidades: newSkills,
        servicoPrincipal: newPrincipal,
      };
    });
  };

  const categoriasProprias = servicosProprios
    .map((s) => s.tipoServico)
    .filter((t): t is TipoServico => !!t);
  const todasHabilidades = Array.from(new Set([...data.habilidades, ...categoriasProprias]));

  const addCustomService = () => {
    const titulo = customService.titulo.trim();
    const descricao = customService.descricao.trim();
    if (!titulo) return toast.error("Dê um nome ao seu serviço.");
    if (descricao.length < 10) return toast.error("Descreva o serviço (mín. 10 letras).");
    const preco = customService.preco.trim() ? Number(customService.preco.replace(",", ".")) : null;
    if (preco != null && (Number.isNaN(preco) || preco < 0))
      return toast.error("Informe um preço válido ou deixe em branco para “a combinar”.");
    if (data.habilidades.length === 0 && !customService.tipoServico)
      return toast.error("Escolha a categoria do serviço para os clientes te encontrarem na busca.");
    if (servicosProprios.length >= 30) return toast.error("Você pode criar até 30 serviços.");
    setServicosProprios((list) => [
      ...list,
      { titulo, descricao, preco, tipoServico: customService.tipoServico || null },
    ]);
    setCustomService(emptyCustomService);
    setShowCustomForm(false);
  };

  const removeCustomService = (index: number) =>
    setServicosProprios((list) => list.filter((_, i) => i !== index));

  const handleNext = () => {
    if (step === 1) {
      const personalDataError = validateProfessionalPersonalData(data);
      if (personalDataError) return toast.error(personalDataError);
    }
    if (step === 2 && (data.endereco.cep.length < 8 || !data.endereco.rua))
      return toast.error("Endereço incompleto.");
    if (step === 3) {
      if (showCustomForm && customService.titulo.trim())
        return toast.error("Clique em “Adicionar serviço” para salvar o serviço que você está criando.");
      if (todasHabilidades.length === 0)
        return toast.error("Escolha ao menos um serviço da lista ou crie o seu próprio.");
    }
    if (step === 4) {
      if (!data.servicoPrincipal)
        return toast.error("Selecione seu serviço principal.");
      if (!data.disponibilidade)
        return toast.error("Informe sua disponibilidade.");
      if (!data.sobre || data.sobre.length < 10)
        return toast.error("Escreva um pouco sobre você (mín. 10 letras).");
      if (!legalAcceptance)
        return toast.error("Confirme os documentos e a maioridade para continuar.");
      handleSubmit();
      return;
    }
    setStep((s) => s + 1);
  };

  const handleSubmit = async () => {
    if (!legalAcceptance) {
      toast.error("Confirme os documentos e a maioridade para continuar.");
      return;
    }
    setIsLoading(true);
    try {
      await ensureCsrfToken();
      const payload = {
        ...data,
        telefone: data.telefone.replace(/\D/g, ""),
        endereco: {
          ...data.endereco,
          cep: data.endereco.cep.replace(/\D/g, ""),
        },
        habilidades: todasHabilidades,
        // AQUI: Usando os dados reais do formulário
        disponibilidade: data.disponibilidade,
        sobre: data.sobre,
        notaTrabalhador: 0.0, // <--- Começando do zero, como deve ser
        // A foto é enviada depois do login (o upload exige conta autenticada).
        avatarUrl: null,
        legalAcceptance,
      };
      await api.post("/trabalhadores", payload);
      const { data: session } = await api.post("/auth/login", {
        email: data.email,
        senha: data.senha,
      });
      login({ ...session.user, role: session.role });
      await refreshCsrfToken();
      if (avatarFile) {
        try {
          const avatarUrl = await uploadFile(avatarFile);
          const { data: updated } = await api.put(`/trabalhadores/atualizar/${session.user.id}`, { avatarUrl });
          updateUser(updated);
        } catch (error: unknown) {
          toast.error(getErrorMessage(error, "Conta criada, mas a foto não foi enviada. Tente de novo nas configurações."));
        }
      }
      if (servicosProprios.length > 0) {
        const results = await Promise.allSettled(servicosProprios.map(criarServicoOferecido));
        if (results.some((r) => r.status === "rejected")) {
          toast.error("Conta criada, mas alguns serviços não foram salvos. Confira em Configurações > Meus serviços.");
        }
      }
      try {
        setLegalStatus(await loadLegalStatus());
      } catch {
        setLegalCheckState("error");
      }
      toast.success("Bem-vindo ao time!");
      navigate(professionalPostRegistrationPath, { replace: true });
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Erro ao cadastrar."));
    } finally {
      setIsLoading(false);
    }
  };

  const steps = ["Perfil", "Endereço", "Habilidades", "Vitrine"];

  return (
    <div className="w-full">
      {/* Stepper */}
      <div className="relative mb-8 flex justify-between">
        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-white/10 -z-10" />
        {steps.map((label, i) => (
          <div
            key={i}
            className="flex min-w-0 flex-1 flex-col items-center bg-dark-surface px-0.5 min-[390px]:px-2"
          >
            <div
              className={`w-4 h-4 rounded-full border-2 transition-all ${
                step > i + 1
                  ? "bg-accent border-accent"
                  : step === i + 1
                  ? "border-accent bg-dark-surface"
                  : "border-dark-subtle bg-dark-surface"
              }`}
            />
            <span
              className={`mt-1 max-w-full break-words text-center text-[8px] font-bold uppercase leading-tight min-[390px]:text-[10px] ${
                step === i + 1 ? "text-accent" : "text-dark-subtle"
              }`}
            >
              {label}
            </span>
          </div>
        ))}
      </div>

      <div className="min-h-[420px]">
        <AnimatePresence mode="wait">
          {/* PASSO 1: PERFIL */}
          {step === 1 && (
            <motion.div
              key="1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-5"
            >
              <ImageUpload
                label="Foto de Perfil"
                value={data.avatarUrl}
                onChange={(url) => updateData("avatarUrl", url)}
                onFileSelected={setAvatarFile}
              />
              <Input
                label="Nome Completo"
                name="nome"
                autoComplete="name"
                required
                value={data.nome}
                onChange={(e) => updateData("nome", e.target.value)}
              />
              <Input
                label="E-mail"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={data.email}
                onChange={(e) => updateData("email", e.target.value)}
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Telefone"
                  name="tel"
                  value={data.telefone}
                  onChange={(e) =>
                    updateData("telefone", formatTelefone(e.target.value))
                  }
                />
                <div>
                  <PasswordInput
                    label="Senha"
                    name="pass"
                    autoComplete="new-password"
                    minLength={12}
                    maxLength={72}
                    required
                    aria-describedby="professional-password-requirements professional-password-strength"
                    placeholder="Use de 12 a 72 caracteres"
                    value={data.senha}
                    onChange={(e) => updateData("senha", e.target.value)}
                  />
                  <span id="professional-password-requirements" className="sr-only">
                    A senha deve ter entre 12 e 72 caracteres.
                  </span>
                  <PasswordStrengthMeter
                    id="professional-password-strength"
                    password={data.senha}
                    userInputs={[data.nome, data.email]}
                  />
                </div>
              </div>
            </motion.div>
          )}

          {/* PASSO 2: ENDEREÇO */}
          {step === 2 && (
            <motion.div
              key="2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <AddressForm
                data={data.endereco}
                onChange={updateAddress}
                isLoading={isLoading}
              />
            </motion.div>
          )}

          {/* PASSO 3: HABILIDADES */}
          {step === 3 && (
            <motion.div
              key="3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Typography
                as="h3"
                className="!text-lg font-bold mb-4 text-center"
              >
                O que você faz?
              </Typography>
              <div className="grid max-h-80 grid-cols-1 gap-2 overflow-y-auto rounded-xl border border-white/5 bg-dark-background/30 p-2 sm:grid-cols-2">
                {allServicosList.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleService(s)}
                    className={`p-3 rounded-lg text-xs font-bold uppercase transition-all border ${
                      data.habilidades.includes(s)
                        ? "bg-accent text-on-accent border-accent shadow-glow-accent"
                        : "bg-transparent border-white/10 text-dark-subtle hover:bg-white/5"
                    }`}
                  >
                    {s.replace(/_/g, " ")}
                  </button>
                ))}
              </div>

              {/* Serviços próprios */}
              <div className="mt-5 space-y-3 rounded-xl border border-primary/20 bg-dark-background/30 p-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-bold text-white">Não achou o que faz? Crie seu próprio serviço</p>
                    <p className="text-xs text-dark-subtle">
                      Nome, descrição e preço do seu jeito. Você pode usar a lista acima, criar os seus, ou os dois.
                    </p>
                  </div>
                  {!showCustomForm && (
                    <Button type="button" size="sm" variant="outline" onClick={() => setShowCustomForm(true)}>
                      + Criar serviço
                    </Button>
                  )}
                </div>

                {servicosProprios.length > 0 && (
                  <ul className="space-y-2">
                    {servicosProprios.map((servico, index) => (
                      <li
                        key={`${servico.titulo}-${index}`}
                        className="flex items-start justify-between gap-3 rounded-lg border border-accent/30 bg-accent/5 p-3"
                      >
                        <div className="min-w-0">
                          <p className="break-words text-sm font-bold text-white">
                            {servico.titulo} · <span className="text-accent">{formatPreco(servico.preco)}</span>
                          </p>
                          {servico.tipoServico && (
                            <p className="text-[11px] uppercase tracking-wide text-primary">
                              {formatTipoServico(servico.tipoServico)}
                            </p>
                          )}
                          <p className="mt-1 break-words text-xs text-dark-subtle">{servico.descricao}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeCustomService(index)}
                          className="shrink-0 text-xs font-semibold text-status-danger hover:underline"
                        >
                          Remover
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                {showCustomForm && (
                  <div className="space-y-3">
                    <input
                      className={customInputClass}
                      placeholder="Nome do serviço (ex.: Montagem de móveis planejados)"
                      maxLength={100}
                      value={customService.titulo}
                      onChange={(e) => setCustomService((c) => ({ ...c, titulo: e.target.value }))}
                    />
                    <textarea
                      className={customInputClass}
                      rows={3}
                      maxLength={500}
                      placeholder="O que está incluso, tempo médio, materiais..."
                      value={customService.descricao}
                      onChange={(e) => setCustomService((c) => ({ ...c, descricao: e.target.value }))}
                    />
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        className={customInputClass}
                        inputMode="decimal"
                        placeholder="Preço em R$ (vazio = a combinar)"
                        value={customService.preco}
                        onChange={(e) => setCustomService((c) => ({ ...c, preco: e.target.value }))}
                      />
                      <select
                        className={customInputClass}
                        value={customService.tipoServico}
                        onChange={(e) =>
                          setCustomService((c) => ({ ...c, tipoServico: e.target.value as TipoServico | "" }))
                        }
                        aria-label="Categoria do serviço"
                      >
                        <option value="">
                          {data.habilidades.length === 0 ? "Categoria (obrigatória)" : "Categoria (opcional)"}
                        </option>
                        {allServicosList.map((tipo) => (
                          <option key={tipo} value={tipo}>
                            {formatTipoServico(tipo)}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setShowCustomForm(false);
                          setCustomService(emptyCustomService);
                        }}
                      >
                        Cancelar
                      </Button>
                      <Button type="button" size="sm" variant="secondary" onClick={addCustomService}>
                        Adicionar serviço
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* PASSO 4: VITRINE (PRINCIPAL + SOBRE + DISPONIBILIDADE) */}
          {step === 4 && (
            <motion.div
              key="4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-5"
            >
              <div>
                <Typography
                  as="h3"
                  className="!text-sm font-bold text-primary mb-2"
                >
                  Seu Serviço Principal
                </Typography>
                <Select
                  value={data.servicoPrincipal}
                  onChange={(value) =>
                    updateData(
                      "servicoPrincipal",
                      value,
                    )
                  }
                  options={todasHabilidades.map((servico) => ({
                    value: servico,
                    label: formatTipoServico(servico),
                  }))}
                  placeholder="Selecione o destaque..."
                  ariaLabel="Serviço principal"
                />
              </div>

              <Input
                label="Disponibilidade"
                name="disp"
                placeholder="Ex: Seg-Sex, 08h às 18h"
                value={data.disponibilidade}
                onChange={(e) => updateData("disponibilidade", e.target.value)}
              />

              <Textarea
                label="Sobre Você (Bio)"
                name="sobre"
                placeholder="Conte sua experiência, tempo de mercado e diferenciais..."
                value={data.sobre}
                onChange={(e) => updateData("sobre", e.target.value)}
                className="min-h-[100px]"
              />
              <LegalConsentFields
                idPrefix="trabalhador"
                value={legalConsent}
                onChange={setLegalConsent}
                onPayloadChange={setLegalAcceptance}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex gap-4 mt-8 pt-6 border-t border-white/10">
        {step > 1 && (
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => setStep((s) => s - 1)}
            disabled={isLoading}
          >
            Voltar
          </Button>
        )}
        <Button
          variant="secondary"
          className="flex-1 shadow-glow-accent"
          onClick={handleNext}
          disabled={isLoading || (step === 4 && !legalAcceptance)}
        >
          {isLoading
            ? "Salvando..."
            : step === 4
            ? "Finalizar Cadastro"
            : "Próximo"}
        </Button>
      </div>
    </div>
  );
}
