import "./globals.css";

export const metadata = {
  title: "AI ASSISSTANT- AI Developer Tool",
  description: "Explain, debug and optimize code snippets or review public GitHub project metadata.",
  authors: [{ name: "Diamond Tirthankar Raj", url: "https://diamond-raj.vercel.app/" }],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
