import { View, Text, Pressable } from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";

import { StepProgress } from "../../components/step-progress";
import { BusinessTypeCard } from "../../components/business-card";
import { useOnboardingStore } from "@/stores/onboardingStore";

export default function BusinessTypeScreen() {
  const router = useRouter();
  const { businessType, setField } = useOnboardingStore();
  const [selected, setSelected] = useState(businessType);

  return (
    <View className="flex-1 bg-background-light dark:bg-background-dark px-6">
      
      {/* Top */}
      <View className="gap-6">
        <View className="flex-row items-center justify-between pt-12">
          <Pressable
            onPress={() => router.back()}
            className="w-10 h-10 rounded-full items-center justify-center"
          >
            <MaterialIcons name="arrow-back" size={22} color="#94a3b8" />
          </Pressable>

          <StepProgress currentStep={2} totalSteps={5} />
        </View>

        {/* Heading */}
        <View className="space-y-3 mt-6">
          <Text className="text-[32px] font-extrabold leading-tight text-slate-900 dark:text-white">
            What describes your 
            <Text className="text-primary text-[#337af4]"> business </Text>
            best?
          </Text>
          <Text className="text-slate-500 dark:text-slate-400 font-medium">
            We&apos;ll tailor your dashboard and tools based on your business type.
          </Text>
        </View>
      </View>

      {/* Grid */}
      <View className="flex-row flex-wrap gap-3 my-10">
        <View className="w-[48%]">
          <BusinessTypeCard
            icon="person"
            title="Freelancer"
            description="Solo professional or contractor"
            color="#135bec"
            selected={selected === "freelancer"}
            onPress={() => setSelected("freelancer")}
          />
        </View>

        <View className="w-[48%]">
          <BusinessTypeCard
            icon="storefront"
            title="Small Business"
            description="Retail, service, or local shop"
            color="#f97316"
            selected={selected === "small_business"}
            onPress={() => setSelected("small_business")}
          />
        </View>

        <View className="w-[48%]">
          <BusinessTypeCard
            icon="groups"
            title="Agency"
            description="Managing multiple clients & teams"
            color="#a855f7"
            selected={selected === "agency"}
            onPress={() => setSelected("agency")}
          />
        </View>

        <View className="w-[48%]">
          <BusinessTypeCard
            icon="domain"
            title="Company"
            description="Enterprise or large organization"
            color="#10b981"
            selected={selected === "company"}
            onPress={() => setSelected("company")}
          />
        </View>
      </View>

      {/* Actions */}
      <View className="gap-2">
        <Pressable
          onPress={() => {
            setField("businessType", selected);
            router.push("/(auth)/(onboarding)/step-3");
          }}
          className="h-14 bg-background-primary rounded-xl flex-row items-center justify-center gap-3"
        >
          <Text className="text-white text-lg font-bold">Continue</Text>
          <MaterialIcons name="arrow-forward" size={20} color="white" />
        </Pressable>

        <Pressable>
          <Text className="text-center text-base font-semibold text-slate-400">
            Skip for now
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
