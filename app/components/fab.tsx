import { Ionicons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";

interface FabProps {
  onPress?: () => void;
}

export const Fab = ({ onPress }: FabProps) => {
  return (
    <View className="absolute bottom-8 right-5">
      <Pressable
        onPress={onPress}
        className="w-16 h-16 rounded-full bg-blue-600 items-center justify-center shadow-xl active:scale-95"
      >
        <Ionicons name="add" size={32} color="white" />
      </Pressable>
    </View>
  );
};
