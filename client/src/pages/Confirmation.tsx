import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { CheckCircle, Home, ArrowRight } from "lucide-react";
import { formatCPF, formatPhone } from "@shared/validation";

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
  termsAccepted: boolean;
}

export default function Confirmation() {
  const [location, navigate] = useLocation();
  
  // Tentar recuperar dados do estado da navegação
  const state = (location as any)?.state;
  const formData: FormData | undefined = state?.formData;

  const containerVariants = {
    initial: { opacity: 0, scale: 0.9 },
    animate: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.5,
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
  };

  return (
    <div className="min-h-screen bg-white text-black flex items-center justify-center py-20">
      <motion.div
        variants={containerVariants}
        initial="initial"
        animate="animate"
        className="w-full max-w-2xl px-4"
      >
        {/* Success Icon */}
        <motion.div
          variants={itemVariants}
          className="mb-8 flex justify-center"
        >
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <CheckCircle size={80} className="text-black" />
          </motion.div>
        </motion.div>

        {/* Title */}
        <motion.h1
          variants={itemVariants}
          className="heading-lg mb-4 text-center"
        >
          Cadastro Realizado com Sucesso!
        </motion.h1>

        {/* Message */}
        <motion.p
          variants={itemVariants}
          className="text-lg text-black/70 mb-8 max-w-lg mx-auto leading-relaxed text-center"
        >
          Parabéns! Seu cadastro na Zenix Segurança foi concluído com sucesso. Você agora tem acesso aos mini mercados autônomos parceiros.
        </motion.p>

        {/* Data Summary */}
        {formData && (
          <motion.div
            variants={itemVariants}
            className="bg-black/5 rounded-2xl p-8 mb-12"
          >
            <h2 className="font-bold text-lg mb-6">Dados Cadastrados</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-black/60 mb-1">Nome Completo</p>
                <p className="font-semibold">{formData.fullName}</p>
              </div>
              <div>
                <p className="text-sm text-black/60 mb-1">CPF</p>
                <p className="font-mono font-semibold">{formatCPF(formData.cpf)}</p>
              </div>
              <div>
                <p className="text-sm text-black/60 mb-1">Email</p>
                <p className="font-semibold">{formData.email}</p>
              </div>
              <div>
                <p className="text-sm text-black/60 mb-1">Telefone</p>
                <p className="font-semibold">{formatPhone(formData.phone)}</p>
              </div>
              <div>
                <p className="text-sm text-black/60 mb-1">Data de Nascimento</p>
                <p className="font-semibold">{new Date(formData.birthDate).toLocaleDateString("pt-BR")}</p>
              </div>
              <div>
                <p className="text-sm text-black/60 mb-1">Localização</p>
                <p className="font-semibold">{formData.city}, {formData.state}</p>
              </div>
              {formData.address && (
                <div className="md:col-span-2">
                  <p className="text-sm text-black/60 mb-1">Endereço</p>
                  <p className="font-semibold">{formData.address}</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Next Steps */}
        <motion.div
          variants={itemVariants}
          className="bg-black/5 rounded-2xl p-8 mb-12"
        >
          <h2 className="font-bold text-lg mb-6">Próximos Passos</h2>
          <ul className="space-y-4">
            {[
              "Você receberá um email de confirmação em breve",
              "Seu status será validado pela equipe Zenix",
              "Após aprovação, você terá acesso completo ao sistema",
              "Você poderá acessar os mini mercados autônomos com seu cadastro",
            ].map((step, index) => (
              <motion.li
                key={index}
                variants={itemVariants}
                className="flex items-start gap-4"
              >
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-black text-white flex items-center justify-center text-sm font-bold">
                  {index + 1}
                </div>
                <span className="text-black/70 pt-0.5">{step}</span>
              </motion.li>
            ))}
          </ul>
        </motion.div>

        {/* Contact Info */}
        <motion.div
          variants={itemVariants}
          className="bg-black text-white rounded-2xl p-8 mb-12"
        >
          <h3 className="font-bold text-lg mb-4">Dúvidas?</h3>
          <p className="text-white/80 mb-4">
            Entre em contato com nosso suporte:
          </p>
          <div className="space-y-2">
            <p className="font-semibold">Email: contato@zenix.com.br</p>
            <p className="font-semibold">Telefone: (11) 3000-0000</p>
          </div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          variants={itemVariants}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button
              onClick={() => navigate("/")}
              variant="outline"
              className="border-black text-black hover:bg-black/5 font-semibold px-8 py-6 flex items-center gap-2 w-full sm:w-auto"
            >
              <Home size={18} />
              Voltar à Home
            </Button>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button
              onClick={() => navigate("/")}
              className="bg-black text-white hover:bg-black/80 font-semibold px-8 py-6 flex items-center gap-2 w-full sm:w-auto"
            >
              Acessar Dashboard
              <ArrowRight size={18} />
            </Button>
          </motion.div>
        </motion.div>

        {/* Footer Note */}
        <motion.p
          variants={itemVariants}
          className="mt-12 text-sm text-black/50 text-center"
        >
          Seu número de registro: <span className="font-mono font-bold">ZX-{Math.random().toString(36).substr(2, 9).toUpperCase()}</span>
        </motion.p>
      </motion.div>
    </div>
  );
}
