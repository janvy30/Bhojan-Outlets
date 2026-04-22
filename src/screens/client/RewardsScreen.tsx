import { useEffect } from "react"
import { StyleSheet, Text, View, ActivityIndicator } from "react-native"

import RewardsConfigCard from "../../components/client/rewards/RewardsConfigCard"
import RewardsStats from "../../components/client/rewards/RewardsStats"
import { useRewards } from "../../context/RewardsContext"

export default function RewardsScreen() {

  const { loadConfig, loading } = useRewards()

  // 🔥 LOAD DATA WHEN SCREEN OPENS
  useEffect(() => {
    loadConfig("CLIENT_ID_HERE") // ⚠️ replace with real client id
  }, [])

  return (

    <View style={styles.container}>

      {/* Page Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Rewards</Text>

        <Text style={styles.subtitle}>
          Manage loyalty rewards and customer benefits
        </Text>
      </View>

      {/* 🔥 LOADING STATE */}
      {loading ? (
        <ActivityIndicator size="large" color="#0852f2" />
      ) : (
        <>
          {/* Stats Cards */}
          <RewardsStats />

          {/* Rewards Configuration */}
          <RewardsConfigCard />
        </>
      )}

    </View>

  )
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#f5f7fb",
    padding: 10
  },

  header: {
    marginTop: 10,
    marginBottom: 23,
    paddingLeft: 13
  },

  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 4
  },

  subtitle: {
    color: "#6b7280",
    fontSize: 14
  }

})