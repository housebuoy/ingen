import { View, Text } from "react-native";

interface StepProgressProps {
  currentStep: number; // 1-based (1, 2, 3...)
  totalSteps: number;
}

export function StepProgress({ currentStep, totalSteps }: StepProgressProps) {
  return (
    <View className="flex-col gap-1">
      <Text className="text-xs font-bold tracking-wider text-slate-400">
        STEP {currentStep} OF {totalSteps}
      </Text>
      <View style={{ flexDirection: "row", gap: 3 }}>
        {Array.from({ length: totalSteps }).map((_, index) => {
          const step = index + 1;
          const isActive = step === currentStep;
          const isCompleted = step < currentStep;

          return (
            <View
              key={step}
              style={{
                height: 6,
                width: isActive ? 25 : 10, // 👈 longer active pill
                borderRadius: 999,
                backgroundColor:
                  isCompleted || isActive ? "#2563EB" : "#E5E7EB",
              }}
            />
          );
        })}
      </View>
    </View>
  );
}
