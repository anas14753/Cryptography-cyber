import CyberEscapeRoomStage from "@/features/cyber-escape/components/CyberEscapeRoomStage";

export default function CyberEscapeChallengePage() {
  return (
    <div className="museum-grid-bg flex flex-1 flex-col">
      <main className="mx-auto w-full max-w-7xl flex-1 px-3 py-4 sm:px-6 md:py-6 lg:px-8 lg:py-8">
        <CyberEscapeRoomStage />
      </main>
    </div>
  );
}
