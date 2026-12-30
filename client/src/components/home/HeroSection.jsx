export default function HeroSection({ lang }) {
  return (
    <header className="mb-12">
      <h1 className="text-4xl sm:text-5xl font-bold mb-4">
        {lang === "en" ? "Amin Islam" : "আমিন ইসলাম"}
      </h1>
      <p className="text-lg text-gray-600">
        {lang === "en" ? "Thoughts on life, learning, and society." : "জীবন, শিক্ষা ও সমাজ নিয়ে ভাবনা।"}
      </p>
    </header>
  );
}
