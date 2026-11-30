import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Iskali } from '@/constants/iskali-theme';
import { useVolunteerData } from '@/context/volunteer-context';
import { rewards } from '@/data/volunteer';
import { AppFrame, Panel, PrimaryButton, Tag, TextButton } from '@/components/iskali-ui';

export function VolunteerProductDetailScreen() {
  const { productId } = useLocalSearchParams<{ productId: string }>();
  const { points, inventory, redeem } = useVolunteerData();
  const [selectedSize, setSelectedSize] = useState('M');
  const [redeemed, setRedeemed] = useState(false);
  const product = rewards.find((item) => item.id === productId);

  if (!product) {
    return (
      <AppFrame role="volunteer" activeTab="home" title="Producto no encontrado">
        <TextButton title="← Tienda canjeable" onPress={() => router.replace('/volunteer/store')} />
        <Panel>
          <Text style={styles.description}>No encontramos este premio. Vuelve a la tienda para elegir otro.</Text>
          <PrimaryButton title="Volver a la tienda" onPress={() => router.replace('/volunteer/store')} />
        </Panel>
      </AppFrame>
    );
  }

  const available = inventory[product.id] ?? 0;
  const enoughPoints = points >= product.points;
  const canRedeem = enoughPoints && available > 0;

  const redeemReward = () => {
    if (!canRedeem) {
      return;
    }

    redeem(product.id, product.points);
    setRedeemed(true);
  };

  return (
    <AppFrame role="volunteer" activeTab="home" title={product.title} subtitle="Detalle del premio">
      <TextButton title="← Tienda canjeable" onPress={() => router.replace('/volunteer/store')} />

      <Panel style={styles.productImagePanel}>
        <Image
          source={product.image}
          contentFit="contain"
          style={styles.productImage}
          accessibilityLabel={`Imagen de ${product.title}`}
        />
      </Panel>

      <View style={styles.productHeading}>
        <Tag>{available} disponibles</Tag>
        <Text style={styles.productTitle}>{product.title}</Text>
        <Text style={styles.muted}>{product.detail}</Text>
      </View>

      {product.sizes && (
        <View style={styles.sizeGroup}>
          <Text style={styles.sizeLabel}>Talla</Text>
          <View style={styles.sizeOptions}>
            {product.sizes.map((size) => {
              const selected = selectedSize === size;
              return (
                <Pressable
                  key={size}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => setSelectedSize(size)}
                  style={[styles.sizeButton, selected && styles.sizeButtonSelected]}>
                  <Text style={[styles.sizeText, selected && styles.sizeTextSelected]}>{size}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}

      <Panel>
        <Text style={styles.description}>{product.description}</Text>
        <Text style={styles.bullet}>• Se recoge en el Centro Iskali</Text>
        <Text style={styles.bullet}>• Presenta tu QR de voluntario</Text>
        <Text style={styles.bullet}>• Canje disponible por 30 días</Text>
        <View style={styles.costRow}>
          <Text style={styles.cost}>{product.points} pts</Text>
          <Text style={styles.muted}>{available} disponibles</Text>
        </View>
      </Panel>

      <View style={styles.balanceRow}>
        <Text style={styles.muted}>Tu saldo</Text>
        <Text style={styles.balance}>{points.toLocaleString('en-US')} pts</Text>
      </View>

      {redeemed ? (
        <Panel style={styles.successPanel}>
          <Text style={styles.successText}>✓ ¡Canje listo! Muestra tu QR en el Centro Iskali.</Text>
        </Panel>
      ) : available === 0 ? (
        <Panel style={styles.statusPanel}>
          <Text style={styles.statusText}>Este premio ya no está disponible.</Text>
        </Panel>
      ) : !enoughPoints ? (
        <Panel style={styles.statusPanel}>
          <Text style={styles.statusText}>
            Te faltan {(product.points - points).toLocaleString('en-US')} pts para este premio.
          </Text>
        </Panel>
      ) : (
        <PrimaryButton
          title={`Canjear por ${product.points} pts`}
          onPress={redeemReward}
        />
      )}
    </AppFrame>
  );
}

const styles = StyleSheet.create({
  productImagePanel: {
    minHeight: 190,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Iskali.greenLight,
  },
  productImage: {
    width: 150,
    height: 150,
  },
  productHeading: {
    gap: 7,
  },
  productTitle: {
    color: Iskali.text,
    fontSize: 24,
    fontWeight: '700',
  },
  muted: {
    color: Iskali.muted,
    fontSize: 12,
    lineHeight: 18,
  },
  sizeGroup: {
    gap: 8,
  },
  sizeLabel: {
    color: Iskali.muted,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  sizeOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  sizeButton: {
    flex: 1,
    minHeight: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Iskali.forest,
    borderRadius: 12,
  },
  sizeButtonSelected: {
    backgroundColor: Iskali.forest,
  },
  sizeText: {
    color: Iskali.forest,
    fontSize: 13,
    fontWeight: '600',
  },
  sizeTextSelected: {
    color: '#FFFFFF',
  },
  description: {
    color: Iskali.text,
    fontSize: 13,
    lineHeight: 20,
  },
  bullet: {
    color: Iskali.muted,
    fontSize: 12,
    lineHeight: 18,
  },
  costRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  cost: {
    color: Iskali.green,
    fontSize: 22,
    fontWeight: '700',
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 14,
    backgroundColor: Iskali.greenLight,
  },
  balance: {
    color: Iskali.forest,
    fontSize: 15,
    fontWeight: '700',
  },
  successPanel: {
    backgroundColor: Iskali.greenLight,
    borderColor: Iskali.greenLight,
  },
  successText: {
    color: Iskali.forest,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  statusPanel: {
    backgroundColor: Iskali.greenLight,
    borderColor: Iskali.greenLight,
  },
  statusText: {
    color: Iskali.forest,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
});
