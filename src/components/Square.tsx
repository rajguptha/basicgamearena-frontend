type Props = { value: "X" | "O" | " "; onClick: () => void; disabled?: boolean };
export default function Square({ value, onClick, disabled }: Props) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="w-20 h-20 text-3xl font-bold border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50"
    >
      {value !== " " ? value : ""}
    </button>
  );
}
