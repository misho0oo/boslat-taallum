import SurveyForm from "../SurveyForm";

export default async function ClassSurveyPage({
  params,
}: {
  params: Promise<{ teacherId: string; classId: string }>;
}) {
  const { teacherId, classId } = await params;
  return <SurveyForm teacherId={teacherId} classId={classId} />;
}
