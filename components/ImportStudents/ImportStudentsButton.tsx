"use client";

interface ImportStudentsButtonProps {
  onClick?: () => void;
}

export default function ImportStudentsButton({
  onClick,
}: ImportStudentsButtonProps) {
  return (
    <button
      type="button"
      className="btn"
      onClick={onClick}
    >
      📥 استيراد بيانات الطلاب
    </button>
  );
}