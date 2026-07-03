import React from "react"; 
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Pressable, 
} from "react-native"; 
 
export default function DashboardScreen() { 
  const saldo = 250000; 
  const entrouHoje = 50000; 
  const saiuHoje = 12000; 
 
  return ( 
    <ScrollView style={styles.container}> 
      {/* HEADER */} 
      <View style={styles.header}> 
        <Text style={styles.subtitle}>Saldo do Negócio</Text> 
        <Text style={styles.balance}> 
          {saldo.toLocaleString("pt-AO")} AOA 
        </Text> 
      </View> 
 
      {/* POS */} 
      <Pressable style={styles.posButton}> 
        <Text style={styles.posText}> 
                Registo rápido (POS) 
        </Text> 
      </Pressable> 
 
      {/* OCR */} 
      <Pressable style={styles.ocrButton}> 
        <Text style={styles.ocrText}> 
                  Adriel é uma pessoa 
        </Text> 
      </Pressable> 
 
      {/* CARDS */} 
      <View style={styles.cardsRow}> 
        <View style={styles.incomeCard}> 
          <Text style={styles.cardLabel}> 
            Entrou Hoje 
          </Text> 
          <Text style={styles.incomeValue}> 
            + {entrouHoje.toLocaleString("pt-AO")} AOA 
          </Text> 
        </View> 
 
        <View style={styles.expenseCard}> 
          <Text style={styles.cardLabel}> 
            Saiu Hoje 
          </Text> 
          <Text style={styles.expenseValue}> 
            - {saiuHoje.toLocaleString("pt-AO")} AOA 
          </Text> 
        </View> 
      </View> 
 
      {/* ÚLTIMOS REGISTOS */} 
      <Text style={styles.sectionTitle}> 
        Últimos Registos 
      </Text> 
 
      <View style={styles.transaction}> 
        <Text style={styles.transactionTitle}> 
          Venda de Produto 
        </Text> 
        <Text style={styles.transactionValue}> 
          +00.000 AOA 
        </Text> 
      </View> 
 
      <View style={styles.transaction}> 
        <Text style={styles.transactionTitle}> 
          Compra de Material 
        </Text> 
        <Text style={styles.transactionExpense}> 
          -00.000 AOA 
        </Text> 
      </View> 
 
      <View style={styles.transaction}> 
        <Text style={styles.transactionTitle}> 
          Serviço Prestado 
        </Text> 
        <Text style={styles.transactionValue}> 
          +00.000 AOA 
        </Text> 
      </View> 
    </ScrollView> 
  ); 
} 
 
const styles = StyleSheet.create({ 
  container: { 
    flex: 1, 
    backgroundColor: "#0D1520", 
  }, 
 
  header: { 
    padding: 20, 
    backgroundColor: "#10233D", 
  }, 
 
  subtitle: { 
    color: "#A0A0A0", 
    fontSize: 12, 
  }, 
 
  balance: { 
    color: "#FFFFFF", 
    fontSize: 32, 
    fontWeight: "bold", 
    marginTop: 5, 
  }, 
 
  posButton: { 
    margin: 16, 
    padding: 18, 
    borderRadius: 16, 
    backgroundColor: "#C9A84C", 
    alignItems: "center", 
  }, 
 
  posText: { 
    color: "#0D1520", 
    fontWeight: "bold", 
    fontSize: 16, 
  }, 
 
  ocrButton: { 
    marginHorizontal: 16, 
    marginBottom: 16, 
    padding: 14, 
    borderRadius: 14, 
    borderWidth: 1, 
    borderColor: "#C9A84C", 
    alignItems: "center", 
  }, 
 
  ocrText: { 
    color: "#C9A84C", 
    fontWeight: "600", 
  }, 
 
  cardsRow: { 
    flexDirection: "row", 
    gap: 10, 
    paddingHorizontal: 16, 
  }, 
 
  incomeCard: { 
    flex: 1, 
    backgroundColor: "#0A2A14", 
    padding: 16, 
    borderRadius: 14, 
  }, 
 
  expenseCard: { 
    flex: 1, 
    backgroundColor: "#2A0A0A", 
    padding: 16, 
    borderRadius: 14, 
  }, 
 
  cardLabel: { 
    color: "#CCCCCC", 
    fontSize: 12, 
  }, 
 
  incomeValue: { 
    color: "#2ECC71", 
    fontWeight: "bold", 
    fontSize: 18, 
    marginTop: 6, 
  }, 
 
  expenseValue: { 
    color: "#E74C3C", 
fontWeight: "bold", 
fontSize: 18, 
marginTop: 6, 
}, 
sectionTitle: { 
color: "#FFFFFF", 
fontSize: 18, 
fontWeight: "bold", 
marginTop: 24, 
marginBottom: 12, 
paddingHorizontal: 16, 
}, 
transaction: { 
backgroundColor: "#162235", 
marginHorizontal: 16, 
marginBottom: 10, 
padding: 14, 
borderRadius: 12, 
}, 
transactionTitle: { 
color: "#FFFFFF", 
marginBottom: 4, 
}, 
transactionValue: { 
color: "#bc9d04", 
fontWeight: "bold", 
}, 
transactionExpense: { 
color: "#E74C3C", 
fontWeight: "bold", 
}, 
}); 