import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Check, Home } from "lucide-react";
import { formatCPF, formatPhone } from "@shared/validation";
import FaceCapture from "@/components/FaceCapture";

type FormStep = 1 | 2 | 3 | 4 | 5;

interface FormData {
  fullName: string;
  cpf: string;
  birthDate: string;
  phone: string;
  email: string;
  city: string;
  state: string;
  address: string;
  profilePhoto: File | null;
  faceDescriptor: number[] | null;
  faceSnapshotBase64: string | null;
  termsAccepted: boolean;
}

const STATES = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA",
  "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN",
  "RS", "RO", "RR", "SC", "SP", "SE", "TO"
];

const STORAGE_KEY = "zenix_signup_draft";

export default function SignUp() {
  const [, navigate] = useLocation();
  const [currentStep, setCurrentStep] = useState<FormStep>(1);
  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    cpf: "",
    birthDate: "",
    phone: "",
    email: "",
    city: "",
    state: "",
    address: "",
    profilePhoto: null,
    faceDescriptor: null,
    faceSnapshotBase64: null,
    termsAccepted: false,
  });
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const createClientMutation = trpc.clients.create.useMutation();
  const checkCPFQuery = trpc.clients.checkCPF.useQuery(
    { cpf: formData.cpf },
    { enabled: formData.cpf.length === 11 }
  );

  // Carregar rascunho ao montar componente
  useEffect(() => {
    const savedDraft = localStorage.getItem(STORAGE_KEY);
    if (savedDraft) {
      try {
        const draft = JSON.parse(savedDraft);
        setFormData(prev => ({
          ...prev,
          ...draft,
          profilePhoto: null, // Não restaurar arquivo (não pode ser serializado)
        }));
        if (draft.photoPreview) {
          setPhotoPreview(draft.photoPreview);
        }
      } catch (error) {
        console.error("Erro ao restaurar rascunho:", error);
      }
    }
  }, []);

  // Salvar rascunho sempre que formData mudar
  useEffect(() => {
    const draftToSave = {
      fullName: formData.fullName,
      cpf: formData.cpf,
      birthDate: formData.birthDate,
      phone: formData.phone,
      email: formData.email,
      city: formData.city,
      state: formData.state,
      address: formData.address,
      termsAccepted: formData.termsAccepted,
      photoPreview,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(draftToSave));
  }, [formData, photoPreview]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;

    if (type === "checkbox") {
      setFormData(prev => ({
        ...prev,
        [name]: (e.target as HTMLInputElement).checked,
      }));
    } else if (name === "cpf") {
      const cleaned = value.replace(/\D/g, "").slice(0, 11);
      setFormData(prev => ({
        ...prev,
        [name]: cleaned,
      }));
    } else if (name === "phone") {
      const cleaned = value.replace(/\D/g, "").slice(0, 11);
      setFormData(prev => ({
        ...prev,
        [name]: cleaned,
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        profilePhoto: file,
      }));

      const reader = new FileReader();
      reader.onload = (event) => {
        setPhotoPreview(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateStep = (step: FormStep): boolean => {
    switch (step) {
      case 1:
        if (!formData.fullName.trim()) {
          toast.error("Nome completo é obrigatório");
          return false;
        }
        if (formData.cpf.length !== 11) {
          toast.error("CPF deve ter 11 dígitos");
          return false;
        }
        if (!formData.birthDate) {
          toast.error("Data de nascimento é obrigatória");
          return false;
        }
        return true;
      case 2:
        if (formData.phone.length < 10) {
          toast.error("Telefone inválido");
          return false;
        }
        if (!formData.email.includes("@")) {
          toast.error("Email inválido");
          return false;
        }
        return true;
      case 3:
        if (!formData.city.trim()) {
          toast.error("Cidade é obrigatória");
          return false;
        }
        if (!formData.state) {
          toast.error("Estado é obrigatório");
          return false;
        }
        return true;
      case 4:
        return true;
      case 5:
        if (!formData.termsAccepted) {
          toast.error("Você deve aceitar os termos de uso");
          return false;
        }
        return true;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      if (currentStep < 5) {
        setCurrentStep((currentStep + 1) as FormStep);
      }
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep((currentStep - 1) as FormStep);
    }
  };

  const handleSubmit = async () => {
    if (!validateStep(5)) return;

    try {
      let profilePhotoBase64: string | undefined;
      let profilePhotoFileName: string | undefined;

      if (formData.profilePhoto) {
        const reader = new FileReader();
        profilePhotoBase64 = await new Promise((resolve) => {
          reader.onload = (event) => {
            const base64 = event.target?.result as string;
            resolve(base64.split(",")[1]);
          };
          reader.readAsDataURL(formData.profilePhoto!);
        }) as string;
        profilePhotoFileName = formData.profilePhoto.name;
      }

      await createClientMutation.mutateAsync({
        fullName: formData.fullName,
        cpf: formData.cpf,
        phone: formData.phone,
        email: formData.email,
        birthDate: formData.birthDate,
        city: formData.city,
        state: formData.state,
        address: formData.address,
        profilePhotoBase64,
        profilePhotoFileName,
        faceDescriptor: formData.faceDescriptor ? JSON.stringify(formData.faceDescriptor) : undefined,
        faceSnapshotBase64: formData.faceSnapshotBase64 ?? undefined,
        termsAccepted: formData.termsAccepted,
      });

      // Limpar rascunho após sucesso
      localStorage.removeItem(STORAGE_KEY);

      toast.success("Cadastro realizado com sucesso!");
      navigate("/confirmation", { state: { formData } });
    } catch (error: any) {
      toast.error(error.message || "Erro ao realizar cadastro");
    }
  };

  const stepVariants = {
    initial: { opacity: 0, x: 100 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -100 },
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-white flex flex-col items-center justify-center py-20 px-4 relative">
      <button
        onClick={() => navigate("/")}
        className="absolute top-6 left-6 text-gray-500 hover:text-gray-900 dark:hover:text-white"
      >
        <Home size={28} />
      </button>

      <div className="w-full max-w-2xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 text-center"
        >
          <h1 className="heading-lg mb-2">Cadastro Zenix Segurança</h1>
          <p className="text-gray-500">Etapa {currentStep} de 5</p>
        </motion.div>

        {/* Progress Bar */}
        <div className="mb-12 flex gap-2">
          {[1, 2, 3, 4, 5].map((step) => (
            <motion.div
              key={step}
              className="flex-1 h-2 bg-gray-200 dark:bg-white/10 rounded-full overflow-hidden"
            >
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: step <= currentStep ? "100%" : "0%" }}
                transition={{ duration: 0.3 }}
                className="h-full bg-gray-900 dark:bg-white"
              />
            </motion.div>
          ))}
        </div>

        {/* Form Steps */}
        <AnimatePresence mode="wait">
          {currentStep === 1 && (
            <motion.div
              key="step1"
              variants={stepVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="space-y-6"
            >
              <div>
                <label className="block text-sm font-semibold mb-2">Nome Completo *</label>
                <Input
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  placeholder="João Silva"
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">CPF *</label>
                <Input
                  name="cpf"
                  value={formatCPF(formData.cpf)}
                  onChange={handleInputChange}
                  placeholder="000.000.000-00"
                  maxLength={14}
                  className={`w-full ${checkCPFQuery.data?.exists ? "border-red-500 focus:ring-red-500" : ""}`}
                />
                {checkCPFQuery.isFetched && checkCPFQuery.data?.exists && (
                  <p className="text-sm text-red-500 mt-1">CPF já cadastrado no sistema</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Data de Nascimento *</label>
                <Input
                  name="birthDate"
                  type="date"
                  value={formData.birthDate}
                  onChange={handleInputChange}
                  className="w-full"
                />
              </div>
            </motion.div>
          )}

          {currentStep === 2 && (
            <motion.div
              key="step2"
              variants={stepVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="space-y-6"
            >
              <div>
                <label className="block text-sm font-semibold mb-2">Telefone *</label>
                <Input
                  name="phone"
                  value={formatPhone(formData.phone)}
                  onChange={handleInputChange}
                  placeholder="(11) 99999-9999"
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Email *</label>
                <Input
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="seu@email.com"
                  className="w-full"
                />
              </div>
            </motion.div>
          )}

          {currentStep === 3 && (
            <motion.div
              key="step3"
              variants={stepVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="space-y-6"
            >
              <div>
                <label className="block text-sm font-semibold mb-2">Cidade *</label>
                <Input
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  placeholder="São Paulo"
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Estado *</label>
                <select
                  name="state"
                  value={formData.state}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-white/20 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white"
                >
                  <option value="">Selecione um estado</option>
                  {STATES.map(state => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Endereço (Opcional)</label>
                <Input
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="Rua, número, complemento"
                  className="w-full"
                />
              </div>
            </motion.div>
          )}

          {currentStep === 4 && (
            <motion.div
              key="step4"
              variants={stepVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="space-y-6"
            >
              <div>
                <label className="block text-sm font-semibold mb-4">Cadastro Facial *</label>
                <FaceCapture
                  onComplete={(descriptor, snapshotBase64) => {
                    setFormData(prev => ({
                      ...prev,
                      faceDescriptor: descriptor,
                      faceSnapshotBase64: snapshotBase64,
                    }));
                  }}
                />
              </div>
            </motion.div>
          )}

          {currentStep === 5 && (
            <motion.div
              key="step5"
              variants={stepVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="space-y-6"
            >
              <div className="bg-gray-100 dark:bg-white/5 p-6 rounded-lg">
                <h3 className="font-bold mb-4">Resumo do Cadastro</h3>
                <div className="space-y-2 text-sm">
                  <p><span className="font-semibold">Nome:</span> {formData.fullName}</p>
                  <p><span className="font-semibold">CPF:</span> {formatCPF(formData.cpf)}</p>
                  <p><span className="font-semibold">Email:</span> {formData.email}</p>
                  <p><span className="font-semibold">Telefone:</span> {formatPhone(formData.phone)}</p>
                  <p><span className="font-semibold">Cidade/Estado:</span> {formData.city}/{formData.state}</p>
                  {formData.faceDescriptor && <p><span className="font-semibold">Cadastro Facial:</span> ✅ Concluído</p>}
                </div>
              </div>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="termsAccepted"
                  checked={formData.termsAccepted}
                  onChange={handleInputChange}
                  className="mt-1"
                />
                <span className="text-sm">
                  Aceito os <a href="#" className="font-semibold hover:underline">termos de uso</a> e a <a href="#" className="font-semibold hover:underline">política de privacidade</a> da Zenix Segurança *
                </span>
              </label>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-12 flex gap-4 justify-between flex-col sm:flex-row"
        >
          <Button
            onClick={handlePrevious}
            disabled={currentStep === 1}
            variant="outline"
            className="flex items-center gap-2"
          >
            <ArrowLeft size={16} />
            Anterior
          </Button>

          {currentStep < 5 ? (
            <Button
              onClick={handleNext}
              className="bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-gray-200 flex items-center gap-2"
            >
              Próximo
              <ArrowRight size={16} />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={createClientMutation.isPending}
              className="bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-gray-200 flex items-center gap-2"
            >
              {createClientMutation.isPending ? "Enviando..." : "Finalizar Cadastro"}
              <Check size={16} />
            </Button>
          )}
        </motion.div>
      </div>
    </div>
  );
}
