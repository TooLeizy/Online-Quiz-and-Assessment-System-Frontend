import HomeMain from "../components/home/HomeMain";

export function meta() {
  return [
    { title: "QuizSpace" },
    { name: "description", content: "Nền tảng kiểm tra trực tuyến." },
  ];
}

export default function Home() {
  return <HomeMain />;
}
