import React, { useState } from 'react';

import MenuHomeScreen from '../menu/screens/MenuHomeScreen';
import AddMenuForm from '../menu/screens/AddMenuForm';
import DeactivatedItemsScreen from '../menu/screens/DeactivatedItemsScreen';

type ScreenType = 'home' | 'add' | 'deactivated';

export default function MenuModule({ onExit }: { onExit?: () => void }) {
  const [screen, setScreen] = useState<ScreenType>('home');

  return (
    <>
      {screen === 'home' && (
        <MenuHomeScreen
          onAdd={() => setScreen('add')}
        />
      )}

      {screen === 'add' && (
        <AddMenuForm
          onBack={() => setScreen('home')}
          onDeactivated={() => setScreen('deactivated')}
        />
      )}

      {screen === 'deactivated' && (
        <DeactivatedItemsScreen
          onBack={() => setScreen('home')}
          onGoHome={() => setScreen('home')}
        />
      )}
    </>
  );
}