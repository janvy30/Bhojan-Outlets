import { useEffect, useState } from "react";
import { View, ActivityIndicator } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function Index({ navigation }) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = await AsyncStorage.getItem("accessToken");
      const user = await AsyncStorage.getItem("user");

      if (!token || !user) {
        navigation.replace("Login");
        return;
      }

      const parsedUser = JSON.parse(user);

      //   ROLE-BASED ROUTING
      if (parsedUser.user_type === "SUPER_ADMIN") {
        navigation.replace("AdminDashboard");
      } else {
        navigation.replace("ClientDashboard");
      }

    } catch (error) {
      console.log("Auth check error:", error);
      navigation.replace("Login");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center"
      }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return null;
}