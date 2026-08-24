import { LayoutDashboard, Package, Shield, TrendingUp } from "lucide-react";

export const SectionLeft = () => {
  const features = [
    { icon: Package, text: "Controle de Estoque" },
    { icon: TrendingUp, text: "Análises em Tempo Real" },
    { icon: Shield, text: "Segurança Garantida" },
    { icon: LayoutDashboard, text: "Dashboard Intuitivo" },
  ];

  return (
    <section className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#0A0A0A] to-[#1a1a2e] items-center justify-center h-screen p-12 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
      <div className="relative z-10 max-w-lg w-full space-y-8">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/30">
              <span className="text-white font-bold text-xl">JF</span>
            </div>
            <span className="text-white font-bold text-2xl tracking-tight">Judy Farma</span>
          </div>

          <h1 className="text-white font-bold text-4xl leading-tight">
            Gerencie sua farmácia com
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500"> inteligência</span>
          </h1>

          <p className="text-gray-300 text-base leading-relaxed">
            O sistema completo para controle de estoque, vendas e gestão da sua farmácia.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-2 gap-3">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-white/5 backdrop-blur-sm rounded-lg p-3 border border-white/10 hover:bg-white/10 transition-all duration-300"
            >
              <feature.icon className="w-5 h-5 text-cyan-400 mb-1.5" />
              <p className="text-white text-sm font-medium">{feature.text}</p>
            </div>
          ))}
        </div>

        {/* Trust indicators */}
        <div className="flex items-center gap-6 pt-4 border-t border-white/10">
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="w-7 h-7 rounded-full bg-gradient-to-br from-gray-600 to-gray-800 border-2 border-[#1a1a2e] flex items-center justify-center">
                  <span className="text-[10px] text-white font-medium">U</span>
                </div>
              ))}
            </div>
            <span className="text-gray-400 text-xs">+500 usuários</span>
          </div>
          <div className="w-px h-6 bg-white/10" />
          <span className="text-gray-400 text-xs">⭐ 4.9/5 Avaliação</span>
        </div>
      </div>
    </section>
  );
};