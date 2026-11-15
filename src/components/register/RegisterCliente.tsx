import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { PasswordInput } from "../ui/PasswordInput";
import { AddressForm } from "./AddressForm";
import { ImageUpload } from "../ui/ImageUpload";
import { useAuthStore } from "../../store/useAuthStore";
import { api, ensureCsrfToken, refreshCsrfToken, uploadFile } from "../../lib/api";
import { toast } from "react-hot-toast";
import { getErrorMessage } from "../../lib/httpError";
import { LegalConsentFields } from "../../features/legal/LegalConsentFields";
import type { LegalConsentState } from "../../features/legal/legalConsent";
import {
  loadLegalStatus,
  type LegalAcceptancePayload,
} from "../../features/legal/legalAcceptanceApi";
import { PasswordStrengthMeter } from "../../features/auth/PasswordStrengthMeter";
import { validateClientPersonalData } from "./personalDataValidation";
import {
  emptyRegisterErrors,
  firstErrorStep,
  splitRegisterErrors,
  type RegisterFieldErrors,
} from "./registerFieldErrors";

const STEP_BY_FIELD: Record<string, number> = {
  nome: 1, email: 1, telefone: 1, senha: 1, avatarUrl: 1,
  endereco: 2, legalAcceptance: 2,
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

export function RegisterCliente() {
  const navigate = useNavigate();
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

  const handleNext = () => {
    if (step === 1) {
      const personalDataError = validateClientPersonalData(data);
      if (personalDataError) return toast.error(personalDataError);
      setStep(2);
    } else {
      if (!legalAcceptance) {
        toast.error("Confirme os documentos e a maioridade para continuar.");
        return;
      }
      handleSubmit();
    }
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
        // A foto é enviada depois do login (o upload exige conta autenticada).
        avatarUrl: null,
        legalAcceptance,
      };
      await api.post("/clientes", payload);
      const { data: session } = await api.post("/auth/login", {
        email: data.email,
        senha: data.senha,
      });
      login({ ...session.user, role: session.role });
      await refreshCsrfToken();
      if (avatarFile) {
        try {
          const avatarUrl = await uploadFile(avatarFile);
          const { data: updated } = await api.put(`/clientes/editar/${session.user.id}`, { avatarUrl });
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
      toast.success("Conta criada! Bem-vindo.");
      navigate("/painel");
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

  return (
    <div className="w-full">
      {/* Stepper Visual */}
      <div className="flex items-center justify-center gap-4 mb-8">
        <div
          className={`flex items-center gap-2 text-sm font-bold ${
            step >= 1 ? "text-accent" : "text-dark-subtle"
          }`}
        >
          <span
            className={`w-6 h-6 rounded-full flex items-center justify-center border ${
              step >= 1
                ? "bg-accent text-on-accent border-accent"
                : "border-dark-subtle"
            }`}
          >
            1
          </span>
          Perfil
        </div>
        <div className="w-10 h-px bg-white/10" />
        <div
          className={`flex items-center gap-2 text-sm font-bold ${
            step >= 2 ? "text-accent" : "text-dark-subtle"
          }`}
        >
          <span
            className={`w-6 h-6 rounded-full flex items-center justify-center border ${
              step >= 2
                ? "bg-accent text-on-accent border-accent"
                : "border-dark-subtle"
            }`}
          >
            2
          </span>
          Endereço
        </div>
      </div>

      <div className="min-h-[380px]">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="1"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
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
                placeholder="Ex: Maria Oliveira"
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
                placeholder="maria@email.com"
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Telefone"
                  name="telefone"
                  value={data.telefone}
                  error={fieldErrors.fields.telefone}
                  onChange={(e) =>
                    updateData("telefone", formatTelefone(e.target.value))
                  }
                  maxLength={15}
                  placeholder="(00) 00000-0000"
                />
                <div>
                  <PasswordInput
                    label="Senha"
                    name="senha"
                    autoComplete="new-password"
                    minLength={12}
                    maxLength={72}
                    required
                    aria-describedby="client-password-requirements client-password-strength"
                    value={data.senha}
                    error={fieldErrors.fields.senha}
                    onChange={(e) => updateData("senha", e.target.value)}
                    placeholder="Use de 12 a 72 caracteres"
                  />
                  <span id="client-password-requirements" className="sr-only">
                    A senha deve ter entre 12 e 72 caracteres.
                  </span>
                  <PasswordStrengthMeter
                    id="client-password-strength"
                    password={data.senha}
                    userInputs={[data.nome, data.email]}
                  />
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-7"
            >
              <AddressForm
                data={data.endereco}
                onChange={updateAddress}
                isLoading={isLoading}
                errors={fieldErrors.endereco}
              />
              <LegalConsentFields
                idPrefix="cliente"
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
            onClick={() => setStep(1)}
            disabled={isLoading}
          >
            Voltar
          </Button>
        )}
        <Button
          variant="secondary"
          className="flex-1 shadow-glow-accent"
          onClick={handleNext}
          disabled={isLoading || (step === 2 && !legalAcceptance)}
        >
          {isLoading
            ? "Criando..."
            : step === 2
            ? "Finalizar Cadastro"
            : "Continuar"}
        </Button>
      </div>
    </div>
  );
}
