import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { LogOut } from "lucide-react";
import { formatCPF, formatPhone } from "@shared/validation";

export default function AdminDashboard() {
  const [, navigate] = useLocation();
  
  const isAuthenticated = sessionStorage.getItem("adminAuthenticated") === "true";
  
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4 text-gray-900">Acesso Negado</h1>
          <p className="text-gray-500 mb-8">Faça login para acessar o painel</p>
          <Button onClick={() => navigate("/admin-login")} className="bg-gray-900 text-white">
            Ir para Login
          </Button>
        </div>
      </div>
    );
  }

  const listClientsQuery = trpc.clients.list.useQuery({ page: 1, pageSize: 50 });
  const purchasesQuery = trpc.clients.listPurchases.useQuery();
  const alertsQuery = trpc.clients.listAlerts.useQuery();

  const deleteMutation = trpc.clients.delete.useMutation({
    onSuccess: () => {
      toast.success("Cliente removido");
      listClientsQuery.refetch();
    },
    onError: (error) => toast.error(error.message),
  });

  const handleDelete = (clientId: number) => {
    if (confirm("Remover este cliente?")) deleteMutation.mutate({ clientId });
  };

  const handleLogout = () => {
    sessionStorage.removeItem("adminAuthenticated");
    navigate("/admin-login");
  };

  const clients = listClientsQuery.data?.clients || [];

  return (
    <div className="min-h-screen bg-gray-100">
      <motion.header initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="border-b border-gray-200 sticky top-0 z-40 bg-white">
        <div className="container flex items-center justify-between h-20">
          <h1 className="text-2xl font-black text-gray-900">ZENIX ADMIN</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">Administrador</span>
            <Button onClick={handleLogout} className="flex items-center gap-2 bg-gray-900 text-white hover:bg-gray-800">
              <LogOut size={16} /> Sair
            </Button>
          </div>
        </div>
      </motion.header>

      <div className="container py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-gray-500 mb-2">Total Clientes</h3>
            <p className="text-3xl font-black text-gray-900">{clients.length}</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-gray-500 mb-2">Total Transações</h3>
            <p className="text-3xl font-black text-gray-900">{purchasesQuery.data?.length || 0}</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-gray-500 mb-2">Clientes que Compraram</h3>
            <p className="text-3xl font-black text-gray-900">{new Set(purchasesQuery.data?.map(p => p.clientId)).size}</p>
          </div>
        </motion.div>

        {alertsQuery.data && alertsQuery.data.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-red-50 border border-red-200 rounded-2xl p-6 mb-6">
            <h3 className="text-sm font-semibold text-red-700 mb-4">Alertas de Fraude</h3>
            <div className="space-y-2">
              {alertsQuery.data.map((alert) => (
                <div key={alert.id} className="flex items-center justify-between bg-white border border-red-200 rounded-lg p-3">
                  <div>
                    <p className="font-semibold text-gray-900">{alert.clientName}</p>
                    <p className="text-sm text-gray-500">Comprou {alert.purchasedQty}x {alert.productName} / Câmera viu {alert.cameraQty}x</p>
                  </div>
                  <p className="text-xs text-gray-400">
                    {alert.createdAt ? new Date(alert.createdAt).toLocaleString("pt-BR") : "-"}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Cliente</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Telefone</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">CPF</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Data/Hora</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Local</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Qtd Validada <span title="Quantidade validada pelo algoritmo de IA para previnir fraudes" className="cursor-help text-gray-400 inline-flex"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg></span></th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Itens Comprados</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Ações</th>
              </tr>
            </thead>
            <tbody>
              {purchasesQuery.data?.map((purchase) => {
                const client = clients.find(c => c.id === purchase.clientId);
                if (!client) return null;
                return (
                  <motion.tr key={purchase.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-6 py-4"><p className="font-semibold text-gray-900">{client.fullName}</p><p className="text-xs text-gray-500">{client.email}</p></td>
                    <td className="px-6 py-4 font-mono text-sm text-gray-700">{formatPhone(client.phone)}</td>
                    <td className="px-6 py-4 font-mono text-sm text-gray-700">{formatCPF(client.cpf)}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {purchase.createdAt ? new Date(purchase.createdAt).toLocaleString("pt-BR") : "-"}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {purchase.marketName || "-"}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {purchase.cameraValidatedQty !== null ? (
                        (() => {
                          try {
                            const items = JSON.parse(purchase.itemsJson);
                            const nutren = items.find((i: any) => i.name === "Nutren");
                            const purchased = nutren?.quantity || 0;
                            const camera = purchase.cameraValidatedQty;
                            if (purchased !== camera) {
                              return (
                                <span className="text-red-600 font-semibold">
                                  {camera} <span className="text-gray-400">/ {purchased}</span>
                                </span>
                              );
                            }
                            return <span className="text-green-600">{camera}</span>;
                          } catch {
                            return "-";
                          }
                        })()
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm max-w-xs text-gray-700">
                      {(() => {
                        try {
                          const items = JSON.parse(purchase.itemsJson);
                          return items.map((item: any, idx: number) => (
                            <div key={idx} className="text-xs">
                              {item.quantity}x {item.name}
                            </div>
                          ));
                        } catch {
                          return <span className="text-gray-400">-</span>;
                        }
                      })()}
                    </td>
                    <td className="px-6 py-4"><Button onClick={() => handleDelete(client.id)} variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50">Excluir</Button></td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </motion.div>
      </div>
    </div>
  );
}