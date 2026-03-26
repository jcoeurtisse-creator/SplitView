import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  TextInput,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Animated,
  PanResponder,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const initialProducts = [
  { id: "DW505", name: 'DEWALT 1/2" Hammer Drill LS', size: "3/8 in", unit: "EA", img: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=200&q=80", qty: 3, confirmed: false },
  { id: "DW714", name: "HammerFlex Safety Gloves", size: "M/L", unit: "EA", img: "https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&fit=crop&w=200&q=80", qty: 3, confirmed: true },
  { id: "DW505b", name: 'DEWALT 1/2" Hammer Drill LS', size: "3/8 in", unit: "EA", img: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=200&q=80", qty: 2, confirmed: false },
  { id: "DW505c", name: 'DEWALT 1/2" Hammer Drill LS', size: "3/8 in", unit: "EA", img: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=200&q=80", qty: 1, confirmed: false },
];

const TABS = [
  { key: "commandes", label: "Commandes", icon: "clipboard-outline" },
  { key: "creer", label: "Créer", icon: "add-circle", active: true },
  { key: "photo", label: "Photo", icon: "camera-outline" },
  { key: "status", label: "Status", icon: "stats-chart-outline" },
  { key: "inventaire", label: "Inventaire", icon: "albums-outline" },
];

function ProductCard({ product, onQtyChange, onToggleConfirm }) {
  return (
    <View style={styles.card}>
      <View style={styles.imageContainer}>
        <Image source={{ uri: product.img }} style={styles.productImage} />
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.productName} numberOfLines={1}>{product.name}</Text>
        
        <View style={styles.specsRow}>
          <Text style={styles.specText}>ID <Text style={styles.specBold}>{product.id}</Text></Text>
          <Text style={styles.specText}>SIZE <Text style={styles.specBold}>{product.size}</Text></Text>
          <Text style={styles.specText}>UNIT <Text style={styles.specBold}>{product.unit}</Text></Text>
        </View>

        <View style={styles.actionRow}>
          <View style={styles.qtyBadge}>
            <Text style={styles.qtyBadgeText}>*Qty</Text>
          </View>
          
          <View style={styles.qtyControl}>
            <Text style={styles.qtyValue}>{product.qty}</Text>
            <View style={styles.qtyDivider} />
            <View style={styles.qtyArrows}>
              <TouchableOpacity onPress={() => onQtyChange(product.id, 1)} style={styles.arrowButton}>
                <Ionicons name="caret-up" size={10} color="#64748B" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => onQtyChange(product.id, -1)} style={styles.arrowButton}>
                <Ionicons name="caret-down" size={10} color="#64748B" />
              </TouchableOpacity>
            </View>
          </View>
          
          <TouchableOpacity 
            style={[styles.confirmButton, product.confirmed && styles.confirmButtonActive]}
            onPress={() => onToggleConfirm(product.id)}
            activeOpacity={0.7}
          >
            {product.confirmed ? (
              <Ionicons name="checkmark" size={18} color="#22C55E" />
            ) : (
              <Ionicons name="add" size={18} color="#3B82F6" />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

function DraggablePanel({ items, onRemove }) {
  const heightAnim = useRef(new Animated.Value(240)).current;
  const lastHeight = useRef(240);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        heightAnim.setOffset(lastHeight.current);
        heightAnim.setValue(0);
      },
      onPanResponderMove: (e, gestureState) => {
        // swipe up = negative dy, height should increase
        heightAnim.setValue(-gestureState.dy);
      },
      onPanResponderRelease: (e, gestureState) => {
        heightAnim.flattenOffset();
        // @ts-ignore
        let currentHeight = heightAnim._value;
        
        const MIN_HEIGHT = 140;
        const MAX_HEIGHT = 500;
        
        if (currentHeight < MIN_HEIGHT) currentHeight = MIN_HEIGHT;
        if (currentHeight > MAX_HEIGHT) currentHeight = MAX_HEIGHT;
        
        // Handle snap back with velocity or just cap it
        if (gestureState.dy > 50) currentHeight = MIN_HEIGHT; // dragged down quite a bit
        if (gestureState.dy < -50) currentHeight = 350; // dragged up quite a bit
        
        lastHeight.current = currentHeight;
        Animated.spring(heightAnim, {
          toValue: currentHeight,
          useNativeDriver: false,
          friction: 9,
          tension: 50
        }).start();
      },
    })
  ).current;

  return (
    <Animated.View style={[styles.panel, { height: heightAnim }]}>
      <View style={styles.panelHandleContainer} {...panResponder.panHandlers}>
        <View style={styles.panelHandle} />
      </View>
      
      <ScrollView style={styles.panelList} contentContainerStyle={{ paddingBottom: 16 }} showsVerticalScrollIndicator={false}>
        {items.length === 0 ? (
          <Text style={styles.emptyText}>Aucun produit sélectionné</Text>
        ) : (
          items.map((item, i) => (
            <View key={i} style={[styles.panelItem, i % 2 === 1 && styles.panelItemDashed]}>
              <Text style={styles.panelItemText}>
                <Text style={styles.panelItemQty}>{item.qty}x </Text>
                {item.name}
              </Text>
              <TouchableOpacity onPress={() => onRemove(item.id)} hitSlop={{top:10, bottom:10, left:10, right:10}}>
                <Ionicons name="trash-outline" size={20} color="#EF4444" />
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>

      <View style={styles.panelButtons}>
        <TouchableOpacity style={styles.panelButton} activeOpacity={0.8}>
          <Text style={styles.panelButtonText}>Envoyer au bureau</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.panelButton} activeOpacity={0.8}>
          <Text style={styles.panelButtonText}>Envoyer fournisseur</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

export default function App() {
  const [search, setSearch] = useState("hamml");
  const [activeTab, setActiveTab] = useState("creer");
  const [items, setItems] = useState(initialProducts);

  const handleQtyChange = (id, delta) => {
    setItems(prev => prev.map(p => p.id === id ? { ...p, qty: Math.max(1, p.qty + delta) } : p));
  };

  const handleToggleConfirm = (id) => {
    setItems(prev => prev.map(p => p.id === id ? { ...p, confirmed: !p.confirmed } : p));
  };

  const handleRemoveFromPanel = (id) => {
    setItems(prev => prev.map(p => p.id === id ? { ...p, confirmed: false } : p));
  };

  const summaryData = items.filter(item => item.confirmed);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity hitSlop={{top:10, bottom:10, left:10, right:10}}>
            <Ionicons name="menu-outline" size={30} color="#1E293B" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Item</Text>
          <View>
            <TouchableOpacity hitSlop={{top:10, bottom:10, left:10, right:10}}>
              <Ionicons name="notifications-outline" size={26} color="#1E293B" />
            </TouchableOpacity>
            <View style={styles.headerBadge} />
          </View>
        </View>

        {/* Search */}
        <View style={styles.searchSection}>
          <View style={styles.searchBox}>
            <Ionicons name="search" size={18} color="#94A3B8" style={styles.searchIcon} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              style={styles.searchInput}
              placeholder="Search items..."
              placeholderTextColor="#94A3B8"
              selectionColor="#3B82F6"
            />
          </View>
        </View>

        {/* Product List */}
        <ScrollView style={styles.productList} contentContainerStyle={{ paddingBottom: 310 }} showsVerticalScrollIndicator={false}>
          {items.map(p => (
            <ProductCard 
              key={p.id} 
              product={p} 
              onQtyChange={handleQtyChange} 
              onToggleConfirm={handleToggleConfirm} 
            />
          ))}
        </ScrollView>

        {/* Draggable Summary Panel */}
        <DraggablePanel items={summaryData} onRemove={handleRemoveFromPanel} />

        {/* Bottom Navigation */}
        <View style={styles.bottomNav}>
          {TABS.map(tab => (
            <TouchableOpacity 
              key={tab.key} 
              style={styles.tabButton}
              onPress={() => setActiveTab(tab.key)}
              activeOpacity={0.7}
            >
              <Ionicons 
                name={tab.icon as any} 
                size={24} 
                color={activeTab === tab.key ? "#2563EB" : "#94A3B8"} 
              />
              <Text style={[styles.tabLabel, activeTab === tab.key && styles.tabLabelActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#1E293B',
    letterSpacing: -0.4,
  },
  headerBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 10,
    height: 10,
    backgroundColor: '#EF4444',
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#fff',
  },
  searchSection: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    backgroundColor: '#fff',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#3B82F6',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fff',
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#1E293B',
    padding: 0,
    fontWeight: '500',
  },
  productList: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#3B82F6',
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  imageContainer: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  productImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  cardContent: {
    flex: 1,
  },
  productName: {
    fontWeight: '700',
    fontSize: 14,
    color: '#1E293B',
    marginBottom: 6,
    letterSpacing: -0.2,
  },
  specsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  specText: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '500',
  },
  specBold: {
    fontWeight: '700',
    color: '#1E293B',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  qtyBadge: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#3B82F6',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  qtyBadgeText: {
    fontSize: 11,
    color: '#2563EB',
    fontWeight: '700',
  },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    overflow: 'hidden',
    height: 30,
    backgroundColor: '#F8FAFC',
  },
  qtyValue: {
    paddingHorizontal: 12,
    fontSize: 14,
    fontWeight: '700',
    color: '#1E293B',
  },
  qtyDivider: {
    width: 1.5,
    height: '100%',
    backgroundColor: '#E2E8F0',
  },
  qtyArrows: {
    flexDirection: 'column',
    justifyContent: 'center',
    width: 26,
  },
  arrowButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1.5,
    borderColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 'auto', // push to the right
  },
  confirmButtonActive: {
    backgroundColor: '#ECFDF5',
    borderColor: '#22C55E',
  },
  panel: {
    position: 'absolute',
    bottom: 65, // just above the new thick bottom nav
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#3B82F6',
    borderBottomWidth: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 10,
    zIndex: 10,
  },
  panelHandleContainer: {
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  panelHandle: {
    width: 50,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#CBD5E1',
  },
  panelList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  emptyText: {
    textAlign: 'center',
    color: '#94A3B8',
    marginTop: 14,
    fontSize: 14,
    fontWeight: '500',
  },
  panelItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  panelItemDashed: {
    borderBottomWidth: 1.5,
    borderBottomColor: '#E2E8F0',
    borderStyle: 'dashed',
  },
  panelItemText: {
    fontSize: 14,
    color: '#1E293B',
    fontWeight: '500',
  },
  panelItemQty: {
    fontWeight: '800',
    color: '#3B82F6',
  },
  panelButtons: {
    flexDirection: 'row',
    padding: 16,
    paddingBottom: 20,
    gap: 12,
  },
  panelButton: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#3B82F6',
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  panelButtonText: {
    color: '#2563EB',
    fontWeight: '700',
    fontSize: 12,
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 70,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    flexDirection: 'row',
    zIndex: 20,
    paddingBottom: Platform.OS === 'ios' ? 20 : 0, // safe area adjustment
  },
  tabButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 8,
  },
  tabLabel: {
    fontSize: 10,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 4,
    fontWeight: '500',
  },
  tabLabelActive: {
    color: '#2563EB',
    fontWeight: '700',
  },
});
