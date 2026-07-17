import SurveyForm from "./SurveyForm";

export default async function SurveyPage({
  params,
}: {
  params: Promise<{ teacherId: string }>;
}) {
  const { teacherId } = await params;
  return <SurveyForm teacherId={teacherId} />;
}
