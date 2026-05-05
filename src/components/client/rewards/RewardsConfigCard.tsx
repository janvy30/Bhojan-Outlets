import { useEffect, useState } from "react"
import {
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from "react-native"
import { useRewards } from "../../../context/RewardsContext"
import { useBreakpoint } from "../../../hooks/usebreakpoint"

export default function RewardsConfigCard() {
  const { config, saveConfig, loading } = useRewards()
  const { isSmallPhone, isMobile, isPhone, cardPadding } = useBreakpoint()

  const [amount, setAmount] = useState("")
  const [points, setPoints] = useState("")
  const [minBilling, setMinBilling] = useState("")
  const [active, setActive] = useState(false)

  /* LOAD CONFIG */
  useEffect(() => {
    if (config) {
      setAmount(config.amount?.toString() || "")
      setPoints(config.points?.toString() || "")
      setMinBilling(config.minBilling?.toString() || "")
      setActive(config.active ?? false)
    }
  }, [config])

  const conversionRule = `₹${amount || 0} = ${points || 0} reward points`

  /* VALIDATION */
  const validate = () => {
    if (!amount || Number(amount) <= 0) {
      return "Amount must be greater than 0"
    }
    if (!points || Number(points) <= 0) {
      return "Points must be greater than 0"
    }
    if (Number(minBilling) < 0) {
      return "Minimum billing cannot be negative"
    }
    return null
  }

  /* SAVE HANDLER */
  const handleSave = async () => {
    try {
      const errorMsg = validate()
      if (errorMsg) { alert(errorMsg); return }

      await saveConfig({
        amount:     Number(amount) || 0,
        points:     Number(points) || 0,
        minBilling: Number(minBilling) || 0,
        active,
      })
      alert("Saved successfully")
    } catch (err: any) {
      alert(err.message || "Save failed")
    }
  }

  // Responsive values
  const titleSize    = isSmallPhone ? 13 : isMobile ? 14 : 16
  const subtitleSize = isSmallPhone ? 11 : isMobile ? 12 : 13
  const labelSize    = isSmallPhone ? 12 : 13
  const inputPad     = isSmallPhone ? 8  : 10
  const inputMT      = isSmallPhone ? 4  : 6
  const fieldMB      = isSmallPhone ? 12 : 15
  const rulePad      = isSmallPhone ? 12 : 15
  const ruleMyV      = isSmallPhone ? 10 : 15
  const savePad      = isSmallPhone ? 12 : 14
  const gap          = isSmallPhone ? 12 : isMobile ? 14 : 20

  // On phones: stack the amount+points fields vertically
  const useColumnLayout = isPhone

  return (
    <View style={[styles.card, { padding: cardPadding }]}>

      {/* HEADER — stack on small phones */}
      <View style={[
        styles.headerRow,
        (isSmallPhone || isMobile) && styles.headerRowPhone,
        { marginBottom: isSmallPhone ? 14 : 20 },
      ]}>
        <View style={styles.headerText}>
          <Text style={[styles.title, { fontSize: titleSize }]}>
            Rewards Conversion Configuration
          </Text>
          <Text style={[styles.subtitle, { fontSize: subtitleSize }]}>
            Set the conversion rate from billing amount to reward points
          </Text>
        </View>

        <View style={[styles.toggleBox, (isSmallPhone || isMobile) && styles.toggleBoxPhone]}>
          <Text style={[styles.toggleText, { fontSize: labelSize }]}>
            {active ? "Active" : "Inactive"}
          </Text>
          <Switch
            value={active}
            onValueChange={setActive}
            trackColor={{ false: "#E5E7EB", true: "#BFDBFE" }}
            thumbColor={active ? "#2563EB" : "#9CA3AF"}
          />
        </View>
      </View>

      {/* AMOUNT + POINTS */}
      <View style={[
        styles.row,
        { gap, marginBottom: fieldMB },
        useColumnLayout && styles.columnLayout,
      ]}>
        <View style={styles.field}>
          <Text style={[styles.fieldLabel, { fontSize: labelSize }]}>Amount (₹)</Text>
          <TextInput
            value={amount}
            onChangeText={setAmount}
            style={[styles.input, { padding: inputPad, marginTop: inputMT, fontSize: labelSize }]}
            keyboardType="numeric"
            placeholder="0"
            placeholderTextColor="#9CA3AF"
          />
        </View>

        <View style={styles.field}>
          <Text style={[styles.fieldLabel, { fontSize: labelSize }]}>Reward Points</Text>
          <TextInput
            value={points}
            onChangeText={setPoints}
            style={[styles.input, { padding: inputPad, marginTop: inputMT, fontSize: labelSize }]}
            keyboardType="numeric"
            placeholder="0"
            placeholderTextColor="#9CA3AF"
          />
        </View>
      </View>

      {/* MIN BILLING */}
      <View style={[styles.field, { marginBottom: fieldMB }]}>
        <Text style={[styles.fieldLabel, { fontSize: labelSize }]}>
          Minimum Billing for Rewards
        </Text>
        <TextInput
          value={minBilling}
          onChangeText={setMinBilling}
          style={[styles.input, { padding: inputPad, marginTop: inputMT, fontSize: labelSize }]}
          keyboardType="numeric"
          placeholder="0"
          placeholderTextColor="#9CA3AF"
        />
      </View>

      {/* RULE */}
      <View style={[styles.ruleBox, { padding: rulePad, marginVertical: ruleMyV }]}>
        <Text style={[styles.ruleTitle, { fontSize: labelSize }]}>Conversion Rule:</Text>
        <Text style={{ fontSize: labelSize, color: "#374151" }}>{conversionRule}</Text>
      </View>

      {/* SAVE */}
      <TouchableOpacity
        style={[styles.saveBtn, { padding: savePad }, loading && { opacity: 0.6 }]}
        onPress={handleSave}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={[styles.saveText, { fontSize: labelSize }]}>Save Configuration</Text>
        )}
      </TouchableOpacity>

    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "white",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  headerRowPhone: {
    flexDirection: "column",
    gap: 12,
  },
  headerText: {
    flex: 1,
    marginRight: 12,
  },

  title: {
    fontWeight: "700",
    color: "#111827",
  },
  subtitle: {
    color: "#6b7280",
    marginTop: 4,
  },

  toggleBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexShrink: 0,
  },
  toggleBoxPhone: {
    alignSelf: "flex-start",
  },
  toggleText: {
    fontWeight: "600",
    color: "#374151",
  },

  row: {
    flexDirection: "row",
  },
  columnLayout: {
    flexDirection: "column",
  },
  field: {
    flex: 1,
  },
  fieldLabel: {
    color: "#374151",
    fontWeight: "500",
  },
  input: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 6,
    backgroundColor: "#F9FAFB",
    color: "#111827",
  },

  ruleBox: {
    backgroundColor: "#F9FAFB",
    borderRadius: 6,
  },
  ruleTitle: {
    fontWeight: "600",
    marginBottom: 4,
    color: "#374151",
  },

  saveBtn: {
    backgroundColor: "#0852f2",
    borderRadius: 8,
    alignItems: "center",
  },
  saveText: {
    color: "white",
    fontWeight: "600",
  },
})