import { View, Text, Pressable } from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";

import { FormInput } from "../../components/form-input";
import { FormSelect } from "../../components/form-select";
import { CountryPicker } from "../../components/country-picker";
import { CurrencyPicker } from "../../components/currency-picker";
import { StepProgress } from "@/app/components/step-progress";
import { useOnboardingStore } from "@/stores/onboardingStore";

const INDUSTRIES = [
  "Design", "Software Development", "Marketing", "Consulting",
  "Photography", "Writing & Content", "Education", "Healthcare",
  "Finance & Accounting", "Legal", "Real Estate", "Construction",
  "Retail", "Food & Beverage", "Media & Entertainment", "Other",
];

export default function BusinessDetailsScreen() {
  const router = useRouter();
  const store = useOnboardingStore();

  const [businessName, setBusinessName] = useState(store.businessName);
  const [industry, setIndustry] = useState(store.industry);
  const [country, setCountry] = useState(store.country);
  const [currency, setCurrency] = useState(store.currency);

  return (
    <View className="flex-1 bg-background-light dark:bg-background-dark px-6 gap-6">
      {/* Header */}
      <View className="space-y-4">
        <View className="flex-row items-center justify-between pt-12">
          <Pressable
            onPress={() => router.back()}
            className="w-10 h-10 rounded-full items-center justify-center"
          >
            <MaterialIcons name="arrow-back" size={22} color="#94a3b8" />
          </Pressable>

          <StepProgress currentStep={3} totalSteps={5} />
        </View>
      </View>

      {/* Title */}
      <View className="space-y-3 mt-6">
        <Text className="text-[32px] font-extrabold leading-tight text-slate-900 dark:text-white">
          Business Details
        </Text>
        <Text className="text-slate-500 dark:text-slate-400 font-medium">
          Tell us about your business so we can customize your invoicing and tax
          settings.
        </Text>
      </View>

      {/* Form */}
      <View className="gap-5 mt-3 mb-10">
        <FormInput
          label="Business Name"
          placeholder="ex. Acme Studio"
          icon="store"
          value={businessName}
          onChangeText={setBusinessName}
        />

        <FormSelect
          label="Industry"
          icon="work"
          value={industry}
          placeholder="Select industry"
          options={INDUSTRIES}
          onSelect={setIndustry}
        />

        <CountryPicker value={country} onSelect={setCountry} />

        <CurrencyPicker value={currency} onSelect={setCurrency} />
      </View>

      {/* Actions */}
      <View className="gap-4">
        <Pressable
          onPress={() => {
            store.setField("businessName", businessName);
            store.setField("industry", industry);
            store.setField("country", country);
            store.setField("currency", currency);
            router.push("/(auth)/(onboarding)/step-4");
          }}
          className="h-14 bg-background-primary rounded-xl flex-row items-center justify-center gap-2"
        >
          <Text className="text-white text-lg font-bold">Continue</Text>
          <MaterialIcons name="arrow-forward" size={20} color="white" />
        </Pressable>

        <Pressable>
          <Text className="text-center text-base font-semibold text-slate-500">
            Skip for now
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
