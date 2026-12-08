import CurrentYear from "./CurrentYear";

export default function Footer() {
  return (
    <footer className="border-t border-border py-8 text-center text-muted text-sm">
      <p>
        Designed & Built by Marcelo © <CurrentYear fallback={new Date().getFullYear()} />
      </p>
    </footer>
  );
}
