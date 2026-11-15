import { useState, useEffect } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { StarIcon } from "../components/ui/Icons";
import { Card } from "../components/ui/Card";
import { Typography } from "../components/ui/Typography";
import { Input } from "../components/ui/Input";
import { Textarea } from "../components/ui/Textarea"; // <--- Importado
import { Button } from "../components/ui/Button";
import { ImageUpload } from "../components/ui/ImageUpload";
import type { Trabalhador, TipoServico } from "../types/api";
import { allServicosList, formatTipoServico } from "../types/api";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";
import { api } from "../lib/api";
import { PortfolioManager } from "../components/ui/PortfolioManager";
import { ServicosOferecidosManager } from "../components/ui/ServicosOferecidosManager";
import { getErrorMessage } from "../lib/httpError";
import { Select } from "../components/ui/Select";

export function TrabalhadorSettingsPage() {
  const { user, updateUser } = useAuthStore();
  const [formData, setFormData] = useState<Trabalhador | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      if (user?.id) {
        try {
          const { data } = await api.get<Trabalhador>(
            `/trabalhadores/buscarPorId/${user.id}`
          );
          setFormData({ ...data, servicos: data.servicos || [] });
        } catch {
          toast.error("Erro ao carregar dados.");
        }
      }
    };
    fetch();
  }, [user?.id]);

  const handleServiceToggle = (service: TipoServico) => {
    setFormData((prev) => {
      if (!prev) return null;
      const exists = prev.servicos.includes(service);
      return {
        ...prev,
        servicos: exists
          ? prev.servicos.filter((s) => s !== service)
          : [...prev.servicos, service],
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData) return;
    setIsLoading(true);
    try {
      // Só os campos editáveis desta tela. Antes o objeto inteiro (com endereço
      // incompleto, avaliações etc.) era enviado e a validação do endereço barrava o salvamento.
      const payload = {
        nome: formData.nome,
        email: formData.email,
        telefone: formData.telefone,
        disponibilidade: formData.disponibilidade,
        sobre: formData.sobre,
        avatarUrl: formData.avatarUrl,
        habilidades: formData.servicos,
        servicoPrincipal: formData.servicoPrincipal || null,
      };
      const { data } = await api.put<Trabalhador>(
        `/trabalhadores/atualizar/${user!.id}`,
        payload
      );
      updateUser(data);
      toast.success("Perfil atualizado!");
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Erro ao salvar."));
    } finally {
      setIsLoading(false);
    }
  };

  if (!formData) return <div className="text-center py-20">Carregando...</div>;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-5xl mx-auto"
    >
      <Typography
        as="h1"
        className="mb-8 !text-3xl font-bold border-b border-white/10 pb-4"
      >
        Meu Perfil Profissional
      </Typography>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-3 gap-8"
      >
        {/* Coluna Esquerda: Foto e Resumo */}
        <div className="space-y-6">
          <Card className="flex flex-col items-center p-6 text-center lg:sticky lg:top-24">
            <ImageUpload
              value={formData.avatarUrl}
              onChange={async (url) => {
                setFormData((p) => (p ? { ...p, avatarUrl: url } : null));
                const { data } = await api.put<Trabalhador>(
                  `/trabalhadores/atualizar/${user!.id}`,
                  { avatarUrl: url },
                );
                updateUser(data);
              }}
            />
            <Typography as="h3" className="mt-4 font-bold">
              {formData.nome}
            </Typography>
            <p className="text-accent font-medium mb-4">
              {formData.servicoPrincipal?.replace(/_/g, " ")}
            </p>
            <div className="w-full border-t border-white/10 pt-4 text-left">
              <p className="text-xs text-dark-subtle mb-1">Nota Atual</p>
              <p className="flex items-center gap-1 text-xl font-bold text-white">
                <StarIcon className="h-4 w-4" />
                {formData.notaTrabalhador?.toFixed(1)}
              </p>
            </div>
          </Card>
        </div>

        {/* Coluna Direita: Dados Completos */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="space-y-6 p-4 sm:p-8">
            <div>
              <Typography
                as="h3"
                className="!text-xl font-semibold mb-4 text-primary"
              >
                Informações Básicas
              </Typography>
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label="Nome"
                  name="nome"
                  value={formData.nome}
                  onChange={(e) =>
                    setFormData({ ...formData, nome: e.target.value })
                  }
                />
                <Input
                  label="Email"
                  name="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                />
                <div className="md:col-span-2">
                  <Input
                    label="Disponibilidade"
                    name="disp"
                    value={formData.disponibilidade}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        disponibilidade: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="md:col-span-2">
                  <Textarea
                    label="Sobre Mim (Bio)"
                    name="sobre"
                    value={formData.sobre || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, sobre: e.target.value })
                    }
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-white/10 pt-6">
              <Typography
                as="h3"
                className="!text-xl font-semibold mb-4 text-primary"
              >
                Serviços Oferecidos
              </Typography>
              <div className="grid max-h-60 grid-cols-1 gap-2 overflow-y-auto rounded-lg border border-white/5 bg-dark-background/30 p-2 sm:grid-cols-2">
                {allServicosList.map((s) => (
                  <label
                    key={s}
                    className={`flex items-center p-2 rounded cursor-pointer transition-all ${
                      formData.servicos.includes(s)
                        ? "bg-accent/20 border border-accent/50"
                        : "hover:bg-white/5"
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="hidden"
                      checked={formData.servicos.includes(s)}
                      onChange={() => handleServiceToggle(s)}
                    />
                    <span
                      className={`text-sm ${
                        formData.servicos.includes(s)
                          ? "text-accent font-bold"
                          : "text-dark-subtle"
                      }`}
                    >
                      {s.replace(/_/g, " ").toLowerCase()}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Seleção do Serviço Principal também nas configs */}
            {formData.servicos.length > 0 && (
              <div className="border-t border-white/10 pt-6">
                <Typography
                  as="h3"
                  className="!text-xl font-semibold mb-4 text-primary"
                >
                  Destaque Principal
                </Typography>
                <Select
                  value={formData.servicoPrincipal}
                  onChange={(value) =>
                    setFormData({
                      ...formData,
                      servicoPrincipal: value,
                    })
                  }
                  options={formData.servicos.map((servico) => ({
                    value: servico,
                    label: formatTipoServico(servico),
                  }))}
                  ariaLabel="Serviço principal"
                />
              </div>
            )}

            <div className="border-t border-white/10 pt-6">
              <Typography
                as="h3"
                className="!text-xl font-semibold mb-4 text-primary"
              >
                Portfólio de trabalhos
              </Typography>
              <PortfolioManager
                trabalhadorId={String(formData.id)}
                servicos={formData.servicos}
              />
            </div>

            <div className="pt-4">
              <Button
                type="submit"
                size="lg"
                variant="secondary"
                className="w-full shadow-glow-accent"
                disabled={isLoading}
              >
                {isLoading ? "Salvando..." : "Salvar Alterações"}
              </Button>
            </div>
          </Card>
        </div>
      </form>

      {/* Fora do formulário do perfil: tem salvamento próprio */}
      <div className="mt-8 lg:ml-[calc(33.333%+0.667rem)]">
        <ServicosOferecidosManager trabalhadorId={String(formData.id)} />
      </div>
    </motion.div>
  );
}
