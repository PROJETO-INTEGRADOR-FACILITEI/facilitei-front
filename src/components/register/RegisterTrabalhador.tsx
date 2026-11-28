import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { PasswordInput } from "../ui/PasswordInput";
import { Typography } from "../ui/Typography";
import { Textarea } from "../ui/Textarea";
import { AddressForm } from "./AddressForm";
import { ImageUpload } from "../ui/ImageUpload";
import { useAuthStore } from "../../store/useAuthStore";
import { api, ensureCsrfToken, refreshCsrfToken, uploadFile } from "../../lib/api";
import { formatTipoServico, type TipoServico } from "../../types/api";
import { ProfissoesPicker } from "../ui/ProfissoesPicker";
import { useQueryClient } from "@tanstack/react-query";
import { profissoesQueryKey } from "../../lib/profissoes";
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
  emptyRegisterErrors,
  firstErrorStep,
  splitRegisterErrors,
  type RegisterFieldErrors,
} from "./registerFieldErrors";

const STEP_BY_FIELD: Record<string, number> = {
  nome: 1, email: 1, telefone: 1, senha: 1, avatarUrl: 1,
  endereco: 2,
  habilidades: 3,
  servicoPrincipal: 4, disponibilidade: 4, sobre: 4, legalAcceptance: 4,
};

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
  const queryClient = useQueryClient();
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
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
    disponibilidade: "",
    sobre: "",
  });

  // Erros que a API devolveu, mostrados embaixo de cada campo.
  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>(emptyRegisterErrors);

  const updateData = <K extends keyof typeof data>(
    field: K,
    value: (typeof data)[K],
  ) => {
    setData((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors.fields[field as string]) {
      setFieldErrors((prev) => ({ ...prev, fields: { ...prev.fields, [field]: "" } }));
    }
  };
  const updateAddress = (field: string, value: string) => {
    setData((prev) => ({
      ...prev,
      endereco: { ...prev.endereco, [field]: value },
    }));
    if (fieldErrors.endereco[field]) {
      setFieldErrors((prev) => ({ ...prev, endereco: { ...prev.endereco, [field]: "" } }));
    }
  };

  // Profissões escolhidas: códigos da lista ou nomes novos (a API cria e adiciona à lista).
  const setHabilidades = (habilidades: TipoServico[]) =>
    setData((prev) => ({
      ...prev,
      habilidades,
      servicoPrincipal: habilidades.includes(prev.servicoPrincipal) ? prev.servicoPrincipal : "",
    }));

  const todasHabilidades = data.habilidades;

  const handleNext = () => {
    if (step === 1) {
      const personalDataError = validateProfessionalPersonalData(data);
      if (personalDataError) return toast.error(personalDataError);
    }
    if (step === 2 && (data.endereco.cep.length < 8 || !data.endereco.rua))
      return toast.error("Endereço incompleto.");
    if (step === 3 && data.habilidades.length === 0)
      return toast.error("Escolha ao menos uma profissão da lista ou crie a sua.");
    if (step === 4) {
      if (!data.servicoPrincipal)
        return toast.error("Selecione sua profissão principal.");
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

  // Cria a conta, faz login e só então envia a foto (o upload exige estar logado).
  // Se a foto falhar a conta continua criada; dá para tentar de novo em Configurações.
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
        servicoPrincipal: data.servicoPrincipal || null,
        disponibilidade: data.disponibilidade,
        sobre: data.sobre,
        notaTrabalhador: 0.0,
        // A foto vai depois do login.
        avatarUrl: null,
        legalAcceptance,
      };
      await api.post("/trabalhadores", payload);
      const { data: session } = await api.post("/auth/login", {
        email: data.email,
        senha: data.senha,
      });
      login({ ...session.user, role: session.role });
      // O login troca a sessão, então o token CSRF antigo não vale mais.
      await refreshCsrfToken();
      if (avatarFile) {
        try {
          const avatarUrl = await uploadFile(avatarFile);
          const { data: updated } = await api.put(`/trabalhadores/atualizar/${session.user.id}`, { avatarUrl });
          updateUser(updated);
        } catch (error: unknown) {
          toast.error(`Conta criada, mas a foto não foi enviada: ${getErrorMessage(error, "erro desconhecido")}
Tente de novo em Configurações.`, { duration: 10000 });
        }
      }
      try {
        setLegalStatus(await loadLegalStatus());
      } catch {
        setLegalCheckState("error");
      }
      // Profissões novas criadas no cadastro passam a aparecer na lista.
      queryClient.invalidateQueries({ queryKey: profissoesQueryKey });
      toast.success("Bem-vindo ao time!");
      navigate(professionalPostRegistrationPath, { replace: true });
    } catch (error: unknown) {
      const errors = splitRegisterErrors(error);
      setFieldErrors(errors);
      const errorStep = firstErrorStep(errors, STEP_BY_FIELD);
      if (errorStep) setStep(errorStep);
      toast.error(getErrorMessage(error, "Não foi possível concluir o cadastro. Tente novamente."), {
        duration: 6000,
      });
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
                error={fieldErrors.fields.nome}
                onChange={(e) => updateData("nome", e.target.value)}
              />
              <Input
                label="E-mail"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={data.email}
                error={fieldErrors.fields.email}
                onChange={(e) => updateData("email", e.target.value)}
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Telefone"
                  name="tel"
                  value={data.telefone}
                  error={fieldErrors.fields.telefone}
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
                    error={fieldErrors.fields.senha}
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
                errors={fieldErrors.endereco}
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
              <p className="mb-3 text-center text-sm text-dark-subtle">
                Escolha na lista. Não achou a sua? Digite e crie: ela entra na lista para todos.
              </p>
              <ProfissoesPicker value={data.habilidades} onChange={setHabilidades} />
            </motion.div>
          )}

          {/* PASSO 4: VITRINE (principal, sobre e disponibilidade) */}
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
                  Sua profissão principal (destaque do perfil)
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
                error={fieldErrors.fields.disponibilidade}
                onChange={(e) => updateData("disponibilidade", e.target.value)}
              />

              <Textarea
                label="Sobre Você (Bio)"
                name="sobre"
                placeholder="Conte sua experiência, tempo de mercado e diferenciais..."
                value={data.sobre}
                error={fieldErrors.fields.sobre}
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
