// import dayjs from "dayjs";
// import { MinsaEmployeePDFCardFront, MedEmployeePDFCardBack } from ".";
// import { Document, Font, Page, StyleSheet } from "@react-pdf/renderer";

// export type MinsaEmployeesPDFCardsProps = {
//   minsaEmployees?: (MinsaEmployee & { qrDataUri?: string })[];
// };

// Font.register({
//   family: "Manrope",
//   fonts: [
//     {
//       src: "https://fonts.googleapis.com/css2?family=Manrope:wght@200;300;400;500;600;700;800&display=swap",
//     },
//     {
//       src: "https://fonts.googleapis.com/css2?family=Inter:wght@200;300;400;500;600;700;800&display=swap",
//       fontWeight: "bold",
//     },
//     {
//       src: "https://fonts.googleapis.com/css2?family=Roboto:wght@200;300;400;500;600;700;800&display=swap",
//       fontStyle: "italic",
//     },
//     {
//       src: "https://fonts.googleapis.com/css2?family=Open+Sans:wght@200;300;400;500;600;700;800&display=swap",
//       fontWeight: "bold",
//       fontStyle: "italic",
//     },
//   ],
// });

// export function MinsaEmployeesPDFCards({
//   minsaEmployees,
// }: MinsaEmployeesPDFCardsProps) {
//   const title = `Cartões do MINSA ${dayjs().format("DD/MM/YYYY")}`;

//   return (
//     <Document subject={title} title={title}>
//       {minsaEmployees?.map((minsaEmployee) => (
//         <>
//           <Page size="ID1" style={styles.page}>
//             <MinsaEmployeePDFCardFront minsaEmployee={minsaEmployee} />
//           </Page>
//           <Page size="ID1" style={styles.page}>
//             <MedEmployeePDFCardBack
//               qrDataUri={minsaEmployee.qrDataUri}
//               minsaEmployee={minsaEmployee}
//             />
//           </Page>
//         </>
//       ))}
//     </Document>
//   );
// }

// const styles = StyleSheet.create({
//   page: {
//     fontFamily: "Manrope",
//     display: "flex",
//     flexDirection: "row",
//     flexWrap: "nowrap",
//     justifyContent: "space-between",
//   },
// });

// Font.registerHyphenationCallback((word: string) => {
//   return [word];
// });
