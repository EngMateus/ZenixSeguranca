import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { Shield, ArrowRight, Menu, X, Settings } from "lucide-react";
import { useState } from "react";

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 },
};

const staggerContainer = {
  animate: {
    transition: { staggerChildren: 0.1, delayChildren: 0.2 },
  },
};

export default function Home() {
  const [, navigate] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 font-oxanium">
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="fixed top-0 left-0 right-0 z-50 bg-gray-950/30 backdrop-blur-md border-b border-gray-800/50"
      >
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <span className="text-lg font-semibold tracking-tight">ZENIX</span>
          </div>

          <div className="flex items-center gap-6 ml-auto">
            <nav className="hidden md:flex items-center gap-6">
              <a href="#como-funciona" className="text-sm text-gray-400 hover:text-white transition-colors">
                Tecnologias
              </a>
              <a href="#contato" className="text-sm text-gray-400 hover:text-white transition-colors">
                Contato
              </a>
              <button
                onClick={() => navigate("/face-login")}
                className="text-sm text-gray-400 hover:text-white transition-colors"
              >
                Entrar
              </button>
            </nav>

            <button
              onClick={() => navigate("/admin-login")}
              className="p-2 rounded-lg hover:bg-gray-800 transition-colors"
              title="Painel Admin"
            >
              <Settings size={18} className="text-gray-500" />
            </button>
          </div>

        </div>

        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }} 
            animate={{ opacity: 1, height: "auto" }} 
            className="md:hidden border-t border-gray-800 bg-gray-900"
          >
            <div className="container py-4 flex flex-col gap-4">
              <a href="#como-funciona" className="text-sm font-medium">Como Funciona</a>
              <a href="#contato" className="text-sm font-medium">Contato</a>
              <Button onClick={() => navigate("/face-login")} variant="outline" className="w-full">
                Entrar
              </Button>
            </div>
          </motion.div>
        )}
      </motion.header>

      <section className="pt-32 pb-20 relative overflow-hidden bg-black">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-br from-gray-800 to-gray-950 rounded-full blur-3xl opacity-50" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-tr from-gray-900 to-gray-950 rounded-full blur-3xl opacity-50" />
        </div>
        
        <div className="container relative">
          <motion.div variants={staggerContainer} initial="initial" animate="animate" className="max-w-3xl">
            <motion.h1 variants={fadeInUp} className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6 text-white">
              Controle de acesso para <span className="text-gray-400">mini mercados autônomos</span>
            </motion.h1>

            <motion.p variants={fadeInUp} className="text-lg text-gray-400 leading-relaxed max-w-xl mb-10">
              A Zenix redefine a jornada em mercados autônomos, unindo segurança e fluidez. Com um cadastro simples e reconhecimento facial de alta precisão, o acesso do cliente é liberado instantaneamente, sem atritos.
            </motion.p>

            <motion.div variants={fadeInUp} className="flex flex-wrap gap-3">
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button onClick={() => navigate("/signup")} className="bg-gray-900 text-white hover:bg-gray-800 font-medium px-6 py-5">
                  Cadastrar Cliente
                  <ArrowRight className="ml-2" size={16} />
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button 
                  variant="outline" 
                  onClick={() => navigate("/face-login")}
                  className="border-gray-700 text-gray-300 hover:bg-gray-800 font-medium px-6 py-5"
                >
                  Entrar
                </Button>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section id="como-funciona" className="py-20 bg-black">
        <div className="w-full">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold mb-3 text-white">Tecnologias</h2>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full mb-12"
          >
            <div className="bg-black shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] rounded-2xl p-3 md:p-4 flex flex-col md:flex-row gap-3 md:gap-4 items-center">
              <div className="w-full md:w-1/2 rounded-lg p-1 flex items-center justify-center">
                <img 
                  src="/images/image.png" 
                  alt="Reconhecimento Facial Zenix" 
                  className="w-3/4 h-auto object-contain mx-auto"
                />
              </div>
              <div className="w-full md:w-1/2 rounded-lg p-3 flex flex-col items-center justify-center text-lg">
                <div className="text-center">
                  <h3 className="text-lg md:text-xl font-bold mb-3 text-white ">Tecnologia Face-API.js</h3>
                </div>
                <div className="text-center">
                  <p className="text-sm md:text-base text-gray-300 mb-4 leading-relaxed ">
                    O algoritmo de reconhecimento facial da Zenix utiliza o <strong className="text-white">face-api.js</strong>, uma biblioteca JavaScript de código aberto baseada em TensorFlow.js, para processar e validar a identidade do cliente em tempo real diretamente no navegador, sem necessidade de enviar imagens para servidores externos.
                  </p>
                  <p className="text-sm md:text-base text-gray-300 mb-4 leading-relaxed ">
                    O sistema captura <strong className="text-white">128 pontos faciais</strong> único de cada rosto, criando uma assinatura biométrica criptografada que permite identificar o cliente com precisão superior a 99%, mesmo em condições de iluminação variadas ou usando óculos.
                  </p>
                  <ul className="text-sm md:text-base text-gray-300 space-y-2 pl-4 ">
                    <li className="flex items-center gap-3">
                      <span className="w-2 h-2 rounded-full bg-green-500" />
                      Captura 128 pontos faciais único
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="w-2 h-2 rounded-full bg-green-500" />
                      Processamento local no navegador
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="w-2 h-2 rounded-full bg-green-500" />
                      Matching em menos de 1 segundo
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="w-2 h-2 rounded-full bg-green-500" />
                      Privacidade total (dados nunca saem do dispositivo)
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="w-2 h-2 rounded-full bg-green-500" />
                      Precisão superior a 99%
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full mb-12"
          >
            <div className="bg-black shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] rounded-2xl p-3 md:p-4 flex flex-col md:flex-row gap-1 md:gap-2 items-center">
              <div className="w-full md:w-1/2 rounded-lg p-1 flex items-center justify-center">
                <img 
                  src="/images/visão_computacional.png" 
                  alt="Visão Computacional" 
                  className="w-3/4 h-auto object-contain mx-auto"
                />
              </div>
              <div className="w-full md:w-1/2 rounded-lg p-3 flex flex-col items-center justify-center text-lg">
                <div className="text-center">
                  <h3 className="text-lg md:text-xl font-bold mb-3 text-white ">Visao Computacional para Rastreamento</h3>
                </div>
                <div className="text-center">
                  <p className="text-sm md:text-base text-gray-300 mb-4 leading-relaxed ">
                    A Zenix utiliza <strong className="text-white">visao computacional</strong> avancada para rastrear clientes dentro do minimercado em tempo real. atraves de cameras estrategicamente posicionadas, o sistema monitora o fluxo de pessoas, identificando areas de maior movimento e otimizando a experiencia de compra.
                  </p>
                  <p className="text-sm md:text-base text-gray-300 mb-4 leading-relaxed ">
                    Nossa tecnologia detecta padroes de comportamento, conta o numero de clientes em cada area e gera heatmaps para ajudar na organizacao do espaco. Tudo isso de forma anonima e respeito a privacidade, em conformidade com a LGPD.
                  </p>
                  <ul className="text-sm md:text-base text-gray-300 space-y-2 pl-4 ">
                    <li className="flex items-center gap-3">
                      <span className="w-2 h-2 rounded-full bg-green-500" />
                      Rastreamento em tempo real
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="w-2 h-2 rounded-full bg-green-500" />
                      Heatmaps de movimentacao
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="w-2 h-2 rounded-full bg-green-500" />
                      Contagem de pessoas por area
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="w-2 h-2 rounded-full bg-green-500" />
                      Privacidade anonima
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="w-2 h-2 rounded-full bg-green-500" />
                      Conformidade com LGPD
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-20 bg-black">
        <div className="container">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="max-w-2xl mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">Pronto para começar?</h2>
            <p className="text-gray-500 mb-8">Entre em contato para saber mais sobre o sistema</p>
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="inline-block">
              <Button onClick={() => navigate("/signup")} className="bg-gray-900 text-white hover:bg-gray-800 font-medium px-8 py-5">
                Falar com a Zenix
                <ArrowRight className="ml-2" size={16} />
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <motion.footer initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ duration: 0.5 }} className="border-t border-black py-12 bg-black" id="contato">
        <div className="container">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-gray-800 to-gray-600 rounded-lg flex items-center justify-center">
                <Shield size={16} className="text-white" />
              </div>
              <span className="text-lg font-semibold">ZENIX</span>
            </div>

            <div className="flex items-center gap-6 text-sm text-gray-400">
              <a href="#contato" className="hover:text-white transition-colors">Contato</a>
              <a href="#" className="hover:text-white transition-colors">Termos</a>
              <a href="#" className="hover:text-white transition-colors">LGPD</a>
            </div>

            <div className="text-sm text-gray-400">
              2026 Zenix. Todos os direitos reservados.
            </div>
          </div>
        </div>
      </motion.footer>
    </div>
  );
}