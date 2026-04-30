import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { createClient, getClientByCPF, listClients, countClients, updateClientApprovalStatus, getClientStats, softDeleteClient, getClientById, getAllFaceDescriptors, createPurchase, getPurchasesByClientId, getAllPurchases, updateCameraCount, getLatestCameraCount, createFraudAlert, getAllFraudAlerts, updatePurchaseCameraValidatedQty } from "./clients";
import { validateCPF, validatePhone, validateEmail, validateBirthDate, validateState } from "./validation";
import { notifyOwner } from "./_core/notification";
import { storagePut } from "./storage";

const createClientSchema = z.object({
  fullName: z.string().min(3, "Nome deve ter pelo menos 3 caracteres"),
  cpf: z.string().refine(validateCPF, "CPF inválido"),
  phone: z.string().refine(validatePhone, "Telefone inválido"),
  email: z.string().email("Email inválido"),
  birthDate: z.string().refine((date) => validateBirthDate(new Date(date)), "Deve ser maior de idade"),
  city: z.string().min(2, "Cidade inválida"),
  state: z.string().length(2).refine(validateState, "Estado inválido"),
  address: z.string().optional(),
  profilePhotoBase64: z.string().optional(),
  profilePhotoFileName: z.string().optional(),
  faceDescriptor: z.string().optional(), // JSON array of 128 floats
  faceSnapshotBase64: z.string().optional(),
  termsAccepted: z.boolean().refine((val) => val === true, "Deve aceitar os termos"),
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  clients: router({
    checkCPF: publicProcedure
      .input(z.object({ cpf: z.string().min(11).max(11) }))
      .query(async ({ input }) => {
        const existingClient = await getClientByCPF(input.cpf);
        return {
          exists: !!existingClient,
        };
      }),

    create: publicProcedure
      .input(createClientSchema)
      .mutation(async ({ input }) => {
        // Verificar se CPF já existe
        const existingClient = await getClientByCPF(input.cpf);
        if (existingClient) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "CPF já cadastrado no sistema",
          });
        }

        let profilePhotoUrl: string | undefined;
        let profilePhotoKey: string | undefined;

        // Fazer upload da foto se fornecida
        if (input.profilePhotoBase64 && input.profilePhotoFileName) {
          try {
            const buffer = Buffer.from(input.profilePhotoBase64, "base64");
            const result = await storagePut(
              `clients/${input.cpf}/profile-photo/${input.profilePhotoFileName}`,
              buffer,
              "image/jpeg"
            );
            profilePhotoUrl = result.url;
            profilePhotoKey = result.key;
          } catch (error) {
            console.error("Erro ao fazer upload da foto:", error);
          }
        }

        // Upload face snapshot if provided
        let faceSnapshotUrl: string | undefined;
        let faceSnapshotKey: string | undefined;

        if (input.faceSnapshotBase64) {
          try {
            const buffer = Buffer.from(input.faceSnapshotBase64, "base64");
            const result = await storagePut(
              `clients/${input.cpf}/face-snapshot/face.jpg`,
              buffer,
              "image/jpeg"
            );
            faceSnapshotUrl = result.url;
            faceSnapshotKey = result.key;
          } catch (error) {
            console.error("Erro ao fazer upload do snapshot facial:", error);
          }
        }

        // Criar cliente com dados da foto e face
        await createClient({
          fullName: input.fullName,
          cpf: input.cpf,
          phone: input.phone,
          email: input.email,
          birthDate: new Date(input.birthDate),
          city: input.city,
          state: input.state.toUpperCase(),
          address: input.address,
          profilePhotoUrl,
          profilePhotoKey,
          faceDescriptor: input.faceDescriptor,
          faceSnapshotUrl,
          faceSnapshotKey,
          termsAccepted: input.termsAccepted,
          approvalStatus: "pending",
          isDeleted: false,
        });

        // Notificar owner
        try {
          await notifyOwner({
            title: "Novo Cadastro na Zenix Segurança",
            content: `Novo cliente cadastrado: ${input.fullName} (${input.cpf})`,
          });
        } catch (error) {
          console.error("Erro ao notificar owner:", error);
        }

        return {
          success: true,
          message: "Cadastro realizado com sucesso!",
        };
      }),

    list: publicProcedure
      .input(z.object({
        search: z.string().optional(),
        approvalStatus: z.enum(["pending", "approved", "rejected"]).optional(),
        sortBy: z.enum(["createdAt", "fullName"]).optional(),
        sortOrder: z.enum(["asc", "desc"]).optional(),
        page: z.number().min(1).default(1),
        pageSize: z.number().min(1).max(100).default(20),
      }))
      .query(async ({ input }) => {
        const offset = (input.page - 1) * input.pageSize;
        const clients_list = await listClients({
          search: input.search,
          approvalStatus: input.approvalStatus,
          sortBy: input.sortBy,
          sortOrder: input.sortOrder,
          limit: input.pageSize,
          offset,
        });

        const total = await countClients({
          search: input.search,
          approvalStatus: input.approvalStatus,
        });

        return {
          clients: clients_list,
          total,
          page: input.page,
          pageSize: input.pageSize,
          totalPages: Math.ceil(total / input.pageSize),
        };
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Acesso negado",
          });
        }

        const client = await getClientById(input.id);
        if (!client) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Cliente não encontrado",
          });
        }

        return client;
      }),

updateApprovalStatus: publicProcedure
      .input(z.object({
        clientId: z.number(),
        status: z.enum(["pending", "approved", "rejected"]),
      }))
      .mutation(async ({ input }) => {
        return await updateClientApprovalStatus(input.clientId, input.status);
      }),

delete: publicProcedure
      .input(z.object({ clientId: z.number() }))
      .mutation(async ({ input }) => {
        return await softDeleteClient(input.clientId);
      }),

    getStats: publicProcedure
      .query(async () => {
        return await getClientStats();
      }),

    recognizeFace: publicProcedure
      .input(z.object({
        descriptor: z.array(z.number()).length(128),
      }))
      .mutation(async ({ input }) => {
        const allClients = await getAllFaceDescriptors();

        let bestMatch: typeof allClients[0] | null = null;
        let bestDistance = Infinity;

        for (const client of allClients) {
          if (!client.faceDescriptor) continue;
          try {
            const stored: number[] = JSON.parse(client.faceDescriptor);
            if (stored.length !== 128) continue;

            // Euclidean distance
            let sum = 0;
            for (let i = 0; i < 128; i++) {
              sum += (input.descriptor[i] - stored[i]) ** 2;
            }
            const distance = Math.sqrt(sum);

            if (distance < bestDistance) {
              bestDistance = distance;
              bestMatch = client;
            }
          } catch {
            continue;
          }
        }

        if (bestMatch && bestDistance < 0.5) {
          return {
            found: true,
            distance: bestDistance,
            client: {
              id: bestMatch.id,
              fullName: bestMatch.fullName,
              city: bestMatch.city,
              state: bestMatch.state,
              profilePhotoUrl: bestMatch.profilePhotoUrl,
              faceSnapshotUrl: bestMatch.faceSnapshotUrl,
              approvalStatus: bestMatch.approvalStatus,
            },
          };
        }

        return { found: false, distance: bestDistance, client: null };
      }),

    createPurchase: publicProcedure
      .input(z.object({
        clientId: z.number(),
        marketName: z.string(),
        marketAddress: z.string(),
        itemsJson: z.string(), // JSON string of items
        totalValue: z.number(),
      }))
      .mutation(async ({ input }) => {
        const result = await createPurchase({
          clientId: input.clientId,
          marketName: input.marketName,
          marketAddress: input.marketAddress,
          itemsJson: input.itemsJson,
          totalValue: input.totalValue,
          status: "completed",
        });
        return { insertId: Number(result?.insertId) || 0 };
      }),

    listPurchases: publicProcedure
      .query(async () => {
        return await getAllPurchases();
      }),

    cameraUpdate: publicProcedure
      .input(z.object({
        productName: z.string(),
        count: z.number(),
      }))
      .mutation(async ({ input }) => {
        await updateCameraCount(input.productName, input.count);
        return { success: true };
      }),

    getLatestCameraCount: publicProcedure
      .query(async () => {
        return await getLatestCameraCount();
      }),

    verifyPurchase: publicProcedure
      .input(z.object({
        purchaseId: z.number(),
        clientId: z.number(),
        items: z.array(z.object({
          name: z.string(),
          quantity: z.number(),
        })),
      }))
      .mutation(async ({ input }) => {
        const cameraCount = await getLatestCameraCount();
        
        const nutrenItem = input.items.find(i => i.name === "Nutren");
        const purchasedQty = nutrenItem?.quantity || 0;
        const cameraQty = nutrenItem ? cameraCount.count : 0;
        
        // Flag as discrepancy if camera is running (count > 0) AND quantities don't match
        // This detects both: took more than paid (fraud) OR paid more than took
        const discrepancy = cameraQty > 0 && purchasedQty !== cameraQty;
        
        if (discrepancy) {
          const client = await getClientById(input.clientId);
          await createFraudAlert({
            clientId: input.clientId,
            clientName: client?.fullName || "Unknown",
            productName: "Nutren",
            purchasedQty,
            cameraQty,
          });
        }
        
        await updatePurchaseCameraValidatedQty(input.purchaseId, cameraQty);
        
        return {
          discrepancy,
          purchasedQty,
          cameraQty,
          productName: "Nutren",
        };
      }),

    listAlerts: publicProcedure
      .query(async () => {
        return await getAllFraudAlerts();
      }),
  }),
});

export type AppRouter = typeof appRouter;
