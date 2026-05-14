import { useState, useEffect, useMemo } from "react";
import {
  View, Text, ScrollView, Pressable, TextInput,
  ActivityIndicator, KeyboardAvoidingView, Platform, Switch,
} from "react-native";
import { router } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/authStore";
import { useProfileStore } from "@/stores/profileStore";
import { useClientsStore } from "@/stores/clientsStore";
import { useInvoicesStore } from "@/stores/invoicesStore";
import { ClientPicker } from "@/app/components/client-picker";
import { FormInput } from "@/app/components/form-input";
import { CurrencyPicker } from "@/app/components/currency-picker";

function todayStr() {
  return new Date().toISOString().split("T")[0];
}

function addDays(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

export default function CreateInvoiceScreen() {
  const { user } = useAuthStore();
  const { profile, fetch: fetchProfile } = useProfileStore();
  const { clients, fetch: fetchClients } = useClientsStore();
  const { fetch: fetchInvoices } = useInvoicesStore();

  const [clientName, setClientName] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [issueDate, setIssueDate] = useState(todayStr());
  const [dueDate, setDueDate] = useState(addDays(30));
  const [currency, setCurrency] = useState("GHS");
  const [subtotalStr, setSubtotalStr] = useState("");
  const [taxRateStr, setTaxRateStr] = useState("0");
  const [discountStr, setDiscountStr] = useState("0");
  const [notes, setNotes] = useState("");
  const [savingDraft, setSavingDraft] = useState(false);
  const [savingSend, setSavingSend] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [numberGenerated, setNumberGenerated] = useState(false);

  const selectedClient = clients.find((c) => c.name === clientName);

  const subtotal = parseFloat(subtotalStr) || 0;
  const taxRate = parseFloat(taxRateStr) || 0;
  const discount = parseFloat(discountStr) || 0;
  const taxAmount = useMemo(() => subtotal * (taxRate / 100), [subtotal, taxRate]);
  const total = useMemo(() => Math.max(0, subtotal + taxAmount - discount), [subtotal, taxAmount, discount]);

  const chargeTax = profile?.charge_tax ?? false;

  useEffect(() => {
    if (!user) return;
    if (!profile) fetchProfile(user.id);
    if (clients.length === 0) fetchClients(user.id);
  }, [user]);

  // Auto-generate invoice number once profile is ready
  useEffect(() => {
    if (!user || numberGenerated) return;
    generateInvoiceNumber();
  }, [user, profile]);

  // Update due date when client changes (use their payment_terms)
  useEffect(() => {
    if (selectedClient) {
      setDueDate(addDays(selectedClient.payment_terms ?? 30));
    }
  }, [clientName]);

  // Sync currency from profile default
  useEffect(() => {
    if (profile?.currency) setCurrency(profile.currency);
  }, [profile]);

  async function generateInvoiceNumber() {
    if (!user) return;
    const { count } = await supabase
      .from("invoices")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id);

    const num = (count ?? 0) + 1;
    const pad = String(num).padStart(4, "0");
    const numbering = profile?.invoice_numbering ?? "simple";
    setInvoiceNumber(
      numbering === "prefixed"
        ? `INV-${new Date().getFullYear()}-${pad}`
        : `INV-${pad}`
    );
    setNumberGenerated(true);
  }

  async function handleSubmit(status: "draft" | "sent") {
    if (!selectedClient) { setError("Please select a client."); return; }
    if (!subtotalStr || subtotal <= 0) { setError("Please enter an amount."); return; }
    if (!user) return;

    setError(null);
    status === "draft" ? setSavingDraft(true) : setSavingSend(true);

    const { error } = await supabase.from("invoices").insert({
      user_id: user.id,
      client_id: selectedClient.id,
      invoice_number: invoiceNumber,
      status,
      issue_date: issueDate,
      due_date: dueDate,
      currency,
      subtotal,
      tax_rate: taxRate,
      tax_amount: taxAmount,
      discount,
      total,
      notes: notes.trim() || null,
    });

    setSavingDraft(false);
    setSavingSend(false);

    if (error) {
      setError(error.message);
    } else {
      fetchInvoices(user.id);
      router.canGoBack() ? router.back() : router.replace("/(tabs)");
    }
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-slate-50 dark:bg-slate-950"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 48 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Modal header */}
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-xl font-bold text-slate-900 dark:text-white">New Invoice</Text>
          <Pressable
            onPress={() => router.canGoBack() ? router.back() : router.replace("/(tabs)")}
            className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center"
          >
            <MaterialIcons name="close" size={20} color="#64748b" />
          </Pressable>
        </View>

        <View className="gap-5">
          {/* Client */}
          <ClientPicker
            clients={clients}
            value={clientName}
            onSelect={setClientName}
          />

          {/* Invoice Number */}
          <FormInput
            label="Invoice Number"
            placeholder="INV-0001"
            icon="tag"
            value={invoiceNumber}
            onChangeText={setInvoiceNumber}
          />

          {/* Dates */}
          <View className="flex-row gap-4">
            <View className="flex-1">
              <FormInput label="Issue Date" placeholder="YYYY-MM-DD" icon="today" value={issueDate} onChangeText={setIssueDate} />
            </View>
            <View className="flex-1">
              <FormInput label="Due Date" placeholder="YYYY-MM-DD" icon="event" value={dueDate} onChangeText={setDueDate} />
            </View>
          </View>

          {/* Currency */}
          <CurrencyPicker value={currency} onSelect={setCurrency} />

          {/* Amount */}
          <View>
            <Text className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1 mb-2">
              Amount ({currency})
            </Text>
            <View className="h-14 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex-row items-center px-4">
              <MaterialIcons name="attach-money" size={20} color="#94a3b8" style={{ marginRight: 8 }} />
              <TextInput
                value={subtotalStr}
                onChangeText={setSubtotalStr}
                placeholder="0.00"
                placeholderTextColor="#94a3b8"
                keyboardType="decimal-pad"
                className="flex-1 text-slate-900 dark:text-white font-medium"
              />
            </View>
          </View>

          {/* Tax — only shown if charge_tax is on */}
          {chargeTax && (
            <View className="flex-row gap-4">
              <View className="flex-1">
                <Text className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1 mb-2">
                  Tax Rate (%)
                </Text>
                <View className="h-14 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex-row items-center px-4">
                  <MaterialIcons name="percent" size={20} color="#94a3b8" style={{ marginRight: 8 }} />
                  <TextInput
                    value={taxRateStr}
                    onChangeText={setTaxRateStr}
                    placeholder="0"
                    placeholderTextColor="#94a3b8"
                    keyboardType="decimal-pad"
                    className="flex-1 text-slate-900 dark:text-white font-medium"
                  />
                </View>
              </View>
              <View className="flex-1">
                <Text className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1 mb-2">
                  Discount
                </Text>
                <View className="h-14 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex-row items-center px-4">
                  <MaterialIcons name="local-offer" size={20} color="#94a3b8" style={{ marginRight: 8 }} />
                  <TextInput
                    value={discountStr}
                    onChangeText={setDiscountStr}
                    placeholder="0.00"
                    placeholderTextColor="#94a3b8"
                    keyboardType="decimal-pad"
                    className="flex-1 text-slate-900 dark:text-white font-medium"
                  />
                </View>
              </View>
            </View>
          )}

          {/* Total Summary */}
          <View className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-4 gap-2">
            {chargeTax && (
              <>
                <View className="flex-row justify-between">
                  <Text className="text-slate-500 dark:text-slate-400 text-sm">Subtotal</Text>
                  <Text className="text-slate-700 dark:text-slate-300 text-sm font-medium">{currency} {subtotal.toFixed(2)}</Text>
                </View>
                <View className="flex-row justify-between">
                  <Text className="text-slate-500 dark:text-slate-400 text-sm">Tax ({taxRate}%)</Text>
                  <Text className="text-slate-700 dark:text-slate-300 text-sm font-medium">{currency} {taxAmount.toFixed(2)}</Text>
                </View>
                {discount > 0 && (
                  <View className="flex-row justify-between">
                    <Text className="text-slate-500 dark:text-slate-400 text-sm">Discount</Text>
                    <Text className="text-green-600 text-sm font-medium">- {currency} {discount.toFixed(2)}</Text>
                  </View>
                )}
                <View className="h-px bg-slate-100 dark:bg-slate-800 my-1" />
              </>
            )}
            <View className="flex-row justify-between">
              <Text className="text-slate-900 dark:text-white font-bold">Total</Text>
              <Text className="text-blue-600 font-bold text-lg">{currency} {total.toFixed(2)}</Text>
            </View>
          </View>

          {/* Notes */}
          <View>
            <Text className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1 mb-2">
              Notes
            </Text>
            <View className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3">
              <TextInput
                value={notes}
                onChangeText={setNotes}
                placeholder="Payment instructions, terms..."
                placeholderTextColor="#94a3b8"
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                className="text-slate-900 dark:text-white font-medium min-h-[72px]"
              />
            </View>
          </View>
        </View>

        {error && (
          <View className="flex-row items-center gap-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3 mt-5">
            <MaterialIcons name="error-outline" size={16} color="#ef4444" />
            <Text className="text-sm text-red-600 dark:text-red-400 flex-1">{error}</Text>
          </View>
        )}

        {/* Action Buttons */}
        <View className="flex-row gap-3 mt-6">
          <Pressable
            onPress={() => handleSubmit("draft")}
            disabled={savingDraft || savingSend}
            className="flex-1 h-14 rounded-xl border border-blue-600 items-center justify-center disabled:opacity-60"
          >
            {savingDraft
              ? <ActivityIndicator color="#2563eb" />
              : <Text className="text-blue-600 font-bold">Save Draft</Text>
            }
          </Pressable>

          <Pressable
            onPress={() => handleSubmit("sent")}
            disabled={savingDraft || savingSend}
            className="flex-1 h-14 bg-blue-600 rounded-xl items-center justify-center disabled:opacity-60"
          >
            {savingSend
              ? <ActivityIndicator color="white" />
              : (
                <View className="flex-row items-center gap-2">
                  <Text className="text-white font-bold">Send Invoice</Text>
                  <MaterialIcons name="send" size={16} color="white" />
                </View>
              )
            }
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
