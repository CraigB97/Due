type DueEnvironmentProps = {
  children: React.ReactNode;
  className?: string;
  variant?: "home" | "quiet";
};

export function DueEnvironment({
  children,
  className = "",
  variant = "home",
}: DueEnvironmentProps) {
  return (
    <main
      className={`due-environment due-environment--${variant} ${className}`.trim()}
    >
      <div aria-hidden="true" className="due-atmosphere due-atmosphere-field" />
      <div
        aria-hidden="true"
        className="due-atmosphere due-atmosphere-contour"
      />
      <div aria-hidden="true" className="due-atmosphere due-atmosphere-grain" />
      {children}
    </main>
  );
}
