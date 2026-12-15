/* =====================================================================
   ROOT LAYOUT — Rudra Collection (Rishikesh, Uttarakhand)
   Ethnic & Readymade Clothing Store · Railway Station Rd, Manvendera Nagar
   ===================================================================== */

export const metadata = {
  title: "Rudra Collection | AI Review Generator",
  description:
    "Share your experience with Rudra Collection at 7, Railway Station Rd, Swarnim, Manvendera Nagar, Rishikesh, Uttarakhand — unstitched & readymade suits, sarees, lehengas, Anarkalis, Farshi suits, party gowns, Indo-Western dresses, co-ord sets and kurti-plazzo sets.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#f8f1ea",
        }}
      >
        {children}
      </body>
    </html>
  );
}
