// import { svgToDataUri } from "@/modules/helpers/svg";
// import { renderToString } from "react-dom/server";
// import { Download, ExternalLink, Loader2Icon, QrCode } from "lucide-react";
// import { useEffect, useState } from "react";
// import { pdf } from "@react-pdf/renderer";
// import {saveAs} from "file-saver"
// import { toast } from "sonner";
// import dayjs from "dayjs";
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogHeader,
//   DialogTitle,
// } from "@/components/shadcn/ui/dialog";
// import { Button } from "@/components/shadcn/ui/button";
// import { minsaEmployeeService } from "@/modules/services/api/minsa-employee";
// import { MinsaEmployeesPDFCards } from "@/components/cards/pdf/cards";

// export default function FilesPdfCardsDialog({
//   onCloseClick,
//   isOpen,
//   minsaEmployees,
// }: {
//   isOpen?: boolean;
//   onCloseClick: () => void;
//   minsaEmployees?: MinsaEmployee[];
//   onSavePDF?: (pdfFile: File) => void;
// }) {
//   const [loading, setLoading] = useState(false);
//   const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);

//   useEffect(() => {
//     const generateBlob = async () => {
//       if (!minsaEmployees || !isOpen) {
//         setPdfBlob(null);
//         return;
//       }
//       setLoading(true);
//       try {
//         const employeesWithToken =
//           await minsaEmployeeService.generateCardNumber(
//             minsaEmployees?.map((employee) => employee.id)
//           );
//         const employeesWithQrCode = await Promise.all(
//           employeesWithToken.map(async (employee) => {
//             const svg = (
//               <QrCode
//                 values={`https://judy-farma.vercel.app/PDF/validar?numero_cliente=${employee.numero_cartao}`}
//               />
//             );
//             const qrDataUri = await svgToDataUri(renderToString(svg));
//             if (!qrDataUri) {
//               throw new Error("QR Code não foi gerado");
//             }
//             return { ...employee, qrDataUri };
//           })
//         );

//         const blob = await pdf(
//           <MinsaEmployeesPDFCards minsaEmployees={employeesWithQrCode} />
//         ).toBlob();
//         setPdfBlob(blob);
//       } catch (error) {
//         toast.error("Erro ao gerar o PDF");
//       } finally {
//         setLoading(false);
//       }
//     };
//     generateBlob();
//   }, [isOpen, minsaEmployees]);

//   const savePDF = () => {
//     if (!pdfBlob) return;

//     try {
//       const file = new File(
//         [pdfBlob],
//         `JUDY FARMA - ${dayjs().format("DD-MM-YYYY - HH[h]-mm")}.pdf`,
//         {
//           type: "application/pdf",
//         }
//       );
//       saveAs(file);
//     } catch (error) {
//       toast.error("Erro ao guardar arquivos");
//     }
//   };

//   const previewPDF = () => {
//     if (!pdfBlob) return;
//     try {
//       const url = URL.createObjectURL(pdfBlob);
//       window.open(url, "_blank");
//     } catch (error) {
//       toast.error("Erro ao gerar a pré-visualização do PDF");
//     }
//   };

//   return (
//     <Dialog open={isOpen}>
//       <DialogContent className="" onCloseClick={onCloseClick}>
//         <DialogHeader>
//           <DialogTitle>Fatura do MINSA</DialogTitle>
//           <DialogDescription>
//             {!pdfBlob || loading
//               ? "Aguarde enquanto o PDF é gerado..."
//               : "PDF gerado com Sucesso. Faça download ou visualize o PDF em outra aba"}
//           </DialogDescription>
//         </DialogHeader>
//         <div className="flex justify-end my-3 gap-3">
//           {!pdfBlob || loading ? (
//             <span className="flex gap-2">
//               Gerando PDF
//               <Loader2Icon className="animate-spin text-teal-600" />
//             </span>
//           ) : (
//             <>
//               <Button
//                 className="flex gap-2"
//                 disabled={!pdfBlob || loading}
//                 onClick={previewPDF}
//               >
//                 Pré-visualizar <ExternalLink />
//               </Button>
//               <Button
//                 className="flex gap-2"
//                 disabled={!pdfBlob || loading}
//                 onClick={savePDF}
//               >
//                 Fazer download <Download />
//               </Button>
//             </>
//           )}
//         </div>
//       </DialogContent>
//     </Dialog>
//   );
// }
