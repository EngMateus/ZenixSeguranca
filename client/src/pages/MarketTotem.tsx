import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { ShoppingCart, Plus, Minus, X, Check, MapPin, CreditCard, Package } from "lucide-react";

interface Item {
  id: number;
  name: string;
  price: number;
  image: string;
  category: string;
}

const ITEMS: Item[] = [
  { id: 1, name: "Pizza Congelada", price: 15.0, image: "https://zaffari.vtexassets.com/arquivos/ids/281804-1200-auto?v=638875787480870000&width=1200&height=auto&aspect=true", category: "Lanches" },
  { id: 2, name: "Mini Coxinha Congelada", price: 17.0, image: "https://static.extramercado.com.br/img/uploads/1/99/33236099.png", category: "Lanches" },
  { id: 3, name: "Hot Pocket", price: 12.0, image: "https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/24244/large/hot-pocket-sadia-x-bacon-145g_88405.jpg", category: "Lanches" },
  { id: 4, name: "Batata Frita Congelada", price: 8.0, image: "https://bretas.vtexassets.com/arquivos/ids/187904-1200-auto?v=638375509394570000&width=1200&height=auto&aspect=true", category: "Lanches" },
  { id: 5, name: "Coca-Cola 350ml", price: 6.0, image: "https://zaffari.vtexassets.com/arquivos/ids/308075-1200-auto?v=639076251393470000&width=1200&height=auto&aspect=true", category: "Bebidas" },
  { id: 6, name: "Coca-Cola 600ml", price: 8.0, image: "https://farmaciaindiana.vtexassets.com/arquivos/ids/310433-1200-1200?v=638477452719570000&width=1200&height=1200&aspect=true", category: "Bebidas" },
  { id: 7, name: "Guaraná 350ml", price: 5.0, image: "https://img.megaboxatacado.com.br/produto/1000X1000/202039_10951.jpg", category: "Bebidas" },
  { id: 8, name: "Água 500ml", price: 3.0, image: "https://bage.supernicolini.com.br/wp-content/webp-express/webp-images/uploads/2020/04/7896436100666.jpg.webp", category: "Bebidas" },
  { id: 9, name: "Doritos", price: 8.0, image: "https://drogariamoderna.vtexassets.com/arquivos/ids/245985-1600-auto?v=638147081030170000&width=1600&height=auto&aspect=true", category: "Salgadinhos" },
  { id: 10, name: "Ruffles", price: 8.0, image: "https://images.tcdn.com.br/img/img_prod/1106817/batata_chips_ruffles_cebola_e_salsa_32g_13387_1_501aea8504363898fee2bebbd79fa876.jpg", category: "Salgadinhos" },
  { id: 11, name: "Cheetos", price: 7.0, image: "https://www.arenaatacado.com.br/on/demandware.static/-/Sites-storefront-catalog-sv/default/dw670072b7/Produtos/467405-7892840822323-salgadinho%20cheetos%20onda%20requeijao%20160g-cheetos-1.jpg", category: "Salgadinhos" },
  { id: 12, name: "Torcida", price: 6.0, image: "https://destro.fbitsstatic.net/img/p/salgadinho-torcida-sabor-churrasco-60g-87638/274635.jpg?w=500&h=500&v=202501231555&qs=ignore", category: "Salgadinhos" },
  { id: 13, name: "Chocolate Lacta", price: 6.0, image: "https://bage.supernicolini.com.br/wp-content/webp-express/webp-images/uploads/2020/04/7622210961679-510x510.jpg.webp", category: "Doces" },
  { id: 14, name: "Chocolate Nestlé", price: 6.0, image: "https://lojasadoce.cdn.magazord.com.br/img/2024/07/produto/3608/barra-de-chocolate-nestle-classico-ao-leite.jpg?ims=800x800", category: "Doces" },
  { id: 15, name: "Bis", price: 7.0, image: "https://destro.fbitsstatic.net/img/p/chocolate-bis-lacta-ao-leite-100-8g-85602/272166-1.jpg?w=500&h=500&v=202501231555&qs=ignore", category: "Doces" },
  { id: 16, name: "Chocolate Ouro branco Lacta", price: 5.0, image: "https://destro.fbitsstatic.net/img/p/chocolate-lacta-ouro-branco-recheado-98g-85603/272167.jpg?w=500&h=500&v=202501231555&qs=ignore", category: "Doces" },
  { id: 17, name: "Paçoquita", price: 5.0, image: "https://images.tcdn.com.br/img/img_prod/746520/pacoquita_mini_embalagem_c_14x15g_santa_helena_5792043_1_20200827172741.jpg", category: "Doces" },
  { id: 18, name: "Trakinas", price: 7.0, image: "https://www.everydaybrazil.com/cdn/shop/files/Trakinas-Morango-Everyday-Brazil_521x521.png?v=1688396247", category: "Biscoitos" },
  { id: 19, name: "Cream Cracker", price: 5.0, image: "https://destro.fbitsstatic.net/img/p/biscoito-cream-cracker-crocks-vitarella-400g-75881/262432-1.jpg?w=500&h=500&v=202501231555&qs=ignore", category: "Biscoitos" },
  { id: 20, name: "Água c/ Gás 500ml", price: 4.0, image: "https://drogariasp.vteximg.com.br/arquivos/ids/527804-1000-1000/681474---agua-mineral-crystal-acqualia-com-gas-500ml.jpg?v=637787380395000000", category: "Bebidas" },
  { id: 21, name: "Cerveja Lata", price: 7.0, image: "https://destro.fbitsstatic.net/img/p/cerveja-amstel-lager-puro-malte-lata-350ml-86942/273939.jpg?w=500&h=500&v=202501231555&qs=ignore", category: "Bebidas" },
  { id: 22, name: "Cerveja Long Neck", price: 10.0, image: "https://www.arenaatacado.com.br/on/demandware.static/-/Sites-storefront-catalog-sv/default/dw789846b0/Produtos/566160-0000078935495-cerveja%20heineken%20shot%20long%20neck%20250ml-heineken-1.jpg", category: "Bebidas" },
  { id: 23, name: "Pão de queijo congelado", price: 8.0, image: "https://assets.instabuy.app.br/ib.item.image.large/l-202109231e6943119b81fa81961c7129.png", category: "Lanches" },
  { id: 24, name: "Energético Monster", price: 7.0, image: "https://www.drogariaminasbrasil.com.br/media/webp/catalog/product/cache/74c1057f7991b4edb2bc7bdaa94de933/image/6470495ae/energetico-juice-khaotic-473ml-monster_jpg.webp", category: "Bebidas" },
  { id: 25, name: "Nutren", price: 9.0, image: "https://zaffari.vtexassets.com/arquivos/ids/311463-1200-auto?v=639105846784330000&width=1200&height=auto&aspect=true", category: "Bebidas" }
];

const CATEGORIES = ["Todos", "Lanches", "Bebidas", "Salgadinhos", "Doces", "Biscoitos"];

interface CartItem extends Item {
  quantity: number;
}

interface Props {
  clientId: number;
  clientName: string;
  marketName: string;
  marketAddress: string;
}

export default function MarketTotem({ clientId, clientName, marketName, marketAddress }: Props) {
  const [, navigate] = useLocation();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [purchaseComplete, setPurchaseComplete] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [searchTerm, setSearchTerm] = useState("");
  const [failedImages, setFailedImages] = useState<Set<number>>(new Set());

  const createPurchaseMutation = trpc.clients.createPurchase.useMutation();
  const verifyPurchaseMutation = trpc.clients.verifyPurchase.useMutation();

  const filteredItems = ITEMS.filter(i => {
    const matchesCategory = selectedCategory === "Todos" || i.category === selectedCategory;
    const matchesSearch = searchTerm === "" || i.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const addToCart = (item: Item) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (itemId: number) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === itemId);
      if (existing && existing.quantity > 1) {
        return prev.map((i) =>
          i.id === itemId ? { ...i, quantity: i.quantity - 1 } : i
        );
      }
      return prev.filter((i) => i.id !== itemId);
    });
  };

  const totalValue = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    const itemsJson = JSON.stringify(cart.map((item) => ({
      name: item.name, price: item.price, quantity: item.quantity,
    })));
    const purchaseResult = await createPurchaseMutation.mutateAsync({
      clientId, marketName, marketAddress, itemsJson,
      totalValue: Math.round(totalValue * 100),
    });
    
    const items = cart.map((item) => ({ name: item.name, quantity: item.quantity }));
    await verifyPurchaseMutation.mutateAsync({
      purchaseId: purchaseResult.insertId,
      clientId,
      items,
    });
    
    setPurchaseComplete(true);
  };

  if (purchaseComplete) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-4">
        <div className="text-center text-white max-w-md">
          <div className="w-16 h-16 border border-white/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check size={32} />
          </div>
          <h1 className="text-2xl font-medium mb-3">Obrigado!</h1>
          <p className="text-white/60 mb-8">{clientName}</p>
          <div className="border border-white/10 rounded p-4 mb-8">
            <p className="text-white/40 text-sm">Total pago</p>
            <p className="text-xl font-medium">R$ {totalValue.toFixed(2).replace(".", ",")}</p>
          </div>
          <Button onClick={() => navigate("/")} className="bg-white text-black hover:bg-gray-200 px-6 py-2 rounded font-medium">
            Voltar ao Inicio
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="fixed top-0 left-0 right-0 z-40 bg-white border-b border-gray-200">
        <div className="container mx-auto flex items-center justify-between h-14 px-4">
          <div className="w-10" />
          <div className="text-center">
            <h1 className="text-lg font-medium tracking-wider">MINI BOX</h1>
            <p className="text-xs text-gray-400">{marketAddress}</p>
          </div>
          <button onClick={() => setShowCart(!showCart)} className="relative p-2">
            <ShoppingCart size={22} />
            <AnimatePresence>
              {cart.length > 0 && (
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -top-1 -right-1 w-5 h-5 bg-black text-white text-xs font-medium rounded-full flex items-center justify-center">
                  {totalItems}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </header>

      <div className="pt-14 pb-20 px-4">
        <div className="mt-3 mb-3">
          <input
            type="text"
            placeholder="Buscar produto..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full py-2 px-3 bg-gray-100 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-gray-400"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-4 mb-4 pt-2 scrollbar-hide">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                selectedCategory === cat 
                  ? "bg-black text-white" 
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item, idx) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                className="bg-white rounded-xl p-3 border border-gray-200 hover:border-gray-400 transition-all"
              >
                <div className="aspect-square rounded-lg overflow-hidden mb-3 relative bg-gray-100">
                  {failedImages.has(item.id) ? (
                    <div className="w-full h-full flex items-center justify-center">
                      <span style={{ fontSize: "2.5rem" }}>{item.name.includes("X-") || item.name.includes("Bacon") ? "🍔" : item.name.includes("Hot") ? "🌭" : item.name.includes("Batata") ? "🍟" : item.name.includes("Coca") || item.name.includes("Guaraná") ? "🥤" : item.name.includes("Água") ? "💧" : item.name.includes("Cerveja") ? "🍺" : item.name.includes("Toddynho") ? "🥛" : item.name.includes("Suco") ? "🧃" : item.name.includes("Doritos") || item.name.includes("Ruffles") || item.name.includes("Cheetos") || item.name.includes("Torcida") ? "🥨" : item.name.includes("Chocolate") || item.name.includes("Bis") || item.name.includes("Ouro") || item.name.includes("Paçoquito") ? "🍫" : item.name.includes("Trakinas") || item.name.includes("Cream") ? "🍪" : "📦"}</span>
                    </div>
                  ) : (
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-full h-full object-cover"
                      onError={() => setFailedImages(prev => new Set(prev).add(item.id))}
                    />
                  )}
                </div>
                <p className="text-sm font-medium mb-1 truncate">{item.name}</p>
                <p className="text-gray-500 mb-3">R$ {item.price.toFixed(2).replace(".", ",")}</p>
                <div className="flex items-center justify-center gap-2">
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="w-8 h-8 bg-gray-200 rounded-full text-lg font-bold hover:bg-gray-300 flex items-center justify-center"
                  >
                    -
                  </button>
                  <span className="w-8 text-center text-sm font-semibold">
                    {cart.find(c => c.id === item.id)?.quantity || 0}
                  </span>
                  <button
                    onClick={() => addToCart(item)}
                    className="w-8 h-8 bg-black text-white rounded-full text-lg font-bold hover:bg-gray-800 flex items-center justify-center"
                  >
                    +
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {showCart && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-40 bg-black/30" onClick={() => setShowCart(false)} />
            <motion.div 
              initial={{ x: "100%" }} 
              animate={{ x: 0 }} 
              exit={{ x: "100%" }} 
              transition={{ type: "spring", damping: 25 }}
              className="fixed top-0 right-0 bottom-0 z-50 w-80 bg-white/60 backdrop-blur-xl border-l border-white/30 flex flex-col"
            >
              <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <ShoppingCart size={22} />
                  <h2 className="font-medium text-lg">Carrinho</h2>
                </div>
                <button onClick={() => setShowCart(false)} className="p-1">
                  <X size={22} className="text-gray-400" />
                </button>
              </div>

              <div className="flex-1 p-4 overflow-y-auto">
                {cart.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    Carrinho vazio
                  </div>
                ) : (
                  <div className="space-y-3">
                    {cart.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                        <img src={item.image} alt={item.name} className="w-12 h-12 rounded-lg object-cover" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{item.name}</p>
                          <p className="text-gray-500 text-sm">R$ {item.price.toFixed(2).replace(".", ",")}</p>
                        </div>
                        <div className="flex items-center gap-2 bg-gray-100 rounded-full p-1">
                          <button onClick={() => removeFromCart(item.id)} className="w-7 h-7 bg-white rounded-full text-sm font-bold shadow flex items-center justify-center">-</button>
                          <span className="w-6 text-center text-sm font-semibold">{item.quantity}</span>
                          <button onClick={() => addToCart(item)} className="w-7 h-7 bg-black text-white rounded-full text-sm font-bold shadow flex items-center justify-center">+</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-4 border-t border-gray-200">
                <div className="flex justify-between mb-3 text-sm">
                  <span className="text-gray-500">Total ({totalItems} itens)</span>
                  <span className="font-medium text-lg">R$ {totalValue.toFixed(2).replace(".", ",")}</span>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => setCart([])}
                    disabled={cart.length === 0}
                    className="flex-1 bg-gray-200 text-gray-700 hover:bg-gray-300 py-3 font-medium rounded-xl disabled:opacity-50"
                  >
                    Esvaziar
                  </Button>
                  <Button
                    onClick={handleCheckout}
                    disabled={cart.length === 0 || createPurchaseMutation.isPending}
                    className="flex-1 bg-black text-white hover:bg-gray-800 py-3 font-medium rounded-xl disabled:opacity-50"
                  >
                    {createPurchaseMutation.isPending ? "Processando..." : "Pagar"}
                  </Button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <button
        type="button"
        id="botao-sair"
        onMouseDown={(e) => {
          e.preventDefault();
          if (cart.length > 0) {
            const confirmed = window.confirm("Você tem itens selecionados. Deseja descartar e sair? Os itens não serão salvos.");
            if (confirmed) {
              setCart([]);
              document.body.innerHTML = "<div style='padding:20px;text-align:center;'>Saindo...</div>";
              window.location.href = "/";
            }
          } else {
            document.body.innerHTML = "<div style='padding:20px;text-align:center;'>Saindo...</div>";
            window.location.href = "/";
          }
        }}
        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "#e5e5e5"; }}
        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "#f5f5f5"; }}
        style={{ position: "fixed", bottom: "1rem", left: "1rem", zIndex: 9999, padding: "8px 14px", backgroundColor: "#f5f5f5", color: "#333", fontWeight: 500, fontSize: "12px", borderRadius: "6px", display: "flex", alignItems: "center", gap: "6px", border: "1px solid #ddd", cursor: "pointer" }}
      >
        Sair
      </button>
    </div>
  );
}