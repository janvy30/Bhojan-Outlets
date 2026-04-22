import { View, Text } from "react-native"
import ProfileDropdown from "@/components/common/ProfileDropdown";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react"

export default function StaffDashboard() {

  const [modules, setModules] = useState<any>({})

  const [restaurantName, setRestaurantName] = useState("");
  const [roleName, setRoleName] = useState("");
 
useEffect(() => {

  const load = async () => {
    const data = await AsyncStorage.getItem("permissions");
    const user = await AsyncStorage.getItem("user");

    if (data) {
      setModules(JSON.parse(data));
    } else {
      setModules({});
    }

    if (user) {
      const parsed = JSON.parse(user);
      setRestaurantName(parsed?.restaurant_name || "Restaurant");
      setRoleName(parsed?.role || "Staff");
    }
  };

  load();

}, []);
return (
  <View style={{ flex: 1, overflow: "visible" }}>

    {/* ✅ HEADER */}
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 20,
        backgroundColor: "#fff",
        borderBottomWidth: 1,
        borderColor: "#eee",
        overflow: "visible",
        zIndex: 100,
        elevation: 10,
      }}
      pointerEvents="box-none"
    >
      <Text style={{ fontSize: 22, fontWeight: "700" }}>
        {restaurantName} - {roleName}
      </Text>

      <View style={{ position: "relative", zIndex: 9999, elevation: 9999 }}>
        <ProfileDropdown />
      </View>
    </View>

    {/* ✅ EXISTING CONTENT */}
    <View style={{ padding: 20 }}>
    {Object.keys(modules).map((module) => (

        <View key={module} style={{ marginBottom: 20 }}>

          <Text style={{ fontWeight: "bold", fontSize: 18 }}>
            {module}
          </Text>

          {modules[module].map((action: any) => (
            <Text key={action.action_name}>
              • {action.action_name}
            </Text>
          ))}

        </View>

      ))}

    </View>
    </View>
  )
}