import { MainPage } from "@/components/pages/MainPage/MainPage";

export default function Home() {
  const isApiKeyConfigured = Boolean(process.env.GEMINI_API_KEY?.trim());

  return <MainPage initialApiConfigured={isApiKeyConfigured} />;
}
