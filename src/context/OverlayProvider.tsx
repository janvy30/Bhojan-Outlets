import React, { createContext, useContext, useState } from "react";
import { View, Modal } from "react-native";

const OverlayContext = createContext<any>(null);

export const OverlayProvider = ({ children }: any) => {
  const [overlay, setOverlay] = useState<any>(null);

  return (
    <OverlayContext.Provider value={{ setOverlay }}>
      
      {/* MAIN APP */}
      <View style={{ flex: 1 }}>
        {children}
      </View>

      {/*   GLOBAL OVERLAY USING MODAL (FIXED) */}
      {overlay && (
        <Modal
          transparent
          animationType="none"
          statusBarTranslucent
        >
          <View
            style={{ flex: 1 }}
            pointerEvents="box-none"
          >
            {overlay}
          </View>
        </Modal>
      )}

    </OverlayContext.Provider>
  );
};

export const useOverlay = () => {
  const ctx = useContext(OverlayContext);

  if (!ctx) {
    throw new Error("useOverlay must be used inside OverlayProvider");
  }

  return ctx;
};