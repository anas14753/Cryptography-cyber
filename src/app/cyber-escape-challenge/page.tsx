import CyberEscapeRoomStage from "@/features/cyber-escape/components/CyberEscapeRoomStage";

export default function CyberEscapeChallengePage() {
  return (
    <div className="museum-grid-bg flex flex-1 flex-col">
      <main className="w-full px-2.5 py-2.5 sm:px-4 sm:py-3 lg:px-6 lg:py-4">
        <CyberEscapeRoomStage />
      </main>
    </div>
  );
}
