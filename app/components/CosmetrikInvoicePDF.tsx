import React from "react";
import { Document, Page, Text, View, StyleSheet, Image } from "@react-pdf/renderer";
import { format } from "date-fns";
import { styles, formatInvoiceDate, InvoicePDFProps } from "./InvoicePDF";

const cosmetrikStyles = StyleSheet.create({
  logo: {
    width: 150,
    marginBottom: 16,
  },
  colNo: {
    width: "8%",
  },
  colItem: {
    width: "44%",
    textAlign: "center",
  },
  colJumlah: {
    width: "48%",
  },
  headBold: {
    fontWeight: "bold",
  },
  totalLabel: {
    width: "52%",
  },
  totalValue: {
    width: "48%",
  },
  notesTitle: {
    fontSize: 12,
    marginTop: 4,
  },
  notesList: {
    marginLeft: 20,
    marginTop: 4,
    marginBottom: 20,
    gap: 4,
  },
  notesItem: {
    fontSize: 12,
    lineHeight: 1.4,
  },
  signatureName: {
    textDecoration: "underline",
  },
  signatureTitle: {
    fontSize: 12,
    marginTop: 2,
    marginLeft: 10,
  },
});

const formatRupiah = (amount: number): string =>
  `Rp ${new Intl.NumberFormat("id-ID").format(amount || 0)}`;

const CosmetrikInvoicePDF: React.FC<InvoicePDFProps> = ({ invoiceData }) => {
  const invoiceDate = formatInvoiceDate(invoiceData.tanggalInvoice);
  const currentYear = invoiceData.tanggalInvoice
    ? invoiceData.tanggalInvoice.slice(0, 4)
    : format(new Date(), "yyyy");
  const notes = invoiceData.cosmetrikKeterangan.filter((note) => note.trim());
  const isBarron = invoiceData.penandatangan.nama === "Barron Konstantin";

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Image src="/logo_cosmetrik.png" style={cosmetrikStyles.logo} />
        <View>
          <Text style={[styles.companyInfo, styles.companyName]}>
            PT. BISNIS TEKNOLOGI CERDAS
          </Text>
          <Text style={styles.companyInfo}>
            Jl. HR. Rasuna Said No. 38, Panunggangan Utara, Pinang
          </Text>
          <Text style={styles.companyInfo}>Kota Tangerang, Banten, 15810</Text>
          <Text style={styles.companyInfo}>Telephone +62 881 686 6088</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.invoiceBody}>
          <Text style={styles.invoiceTitle}>INVOICE</Text>

          <View style={styles.headerSection}>
            <View style={styles.clientInfo}>
              <Text style={styles.label}>
                <Text style={styles.labelBold}>Kepada Yth. :</Text>
              </Text>
              <Text style={styles.labelBold}>
                {invoiceData.namaPerusahaan || "[Nama Perusahaan]"}
              </Text>
              <Text style={styles.label}>
                {invoiceData.alamatPerusahaan || "[Alamat atau PIC Perusahaan]"}
              </Text>
            </View>
            <View style={styles.invoiceInfo}>
              <Text style={styles.invoiceNumber} wrap={false}>
                No. Invoice :{" "}
                {invoiceData.noInvoice
                  ? `${invoiceData.noInvoice}/SPP/${currentYear}`
                  : "[No. Invoice]"}
              </Text>
            </View>
          </View>

          <Text style={styles.dateSection}>Tanggal : {invoiceDate}</Text>

          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text
                style={[
                  styles.tableCellNo,
                  cosmetrikStyles.colNo,
                  cosmetrikStyles.headBold,
                ]}
              >
                No.
              </Text>
              <Text
                style={[
                  styles.tableCell,
                  cosmetrikStyles.colItem,
                  cosmetrikStyles.headBold,
                ]}
              >
                Item
              </Text>
              <Text style={[styles.tableCellBoldLast, cosmetrikStyles.colJumlah]}>
                Jumlah
              </Text>
            </View>

            {invoiceData.cosmetrikItems.map((item, index) => (
              <View style={styles.tableRow} key={index} wrap={false}>
                <Text style={[styles.tableCellNo, cosmetrikStyles.colNo]}>
                  {index + 1}.
                </Text>
                <Text style={[styles.tableCell, cosmetrikStyles.colItem]}>
                  {item.nama || "[Item]"}
                </Text>
                <Text style={[styles.tableCellLast, cosmetrikStyles.colJumlah]}>
                  {item.jumlah}
                </Text>
              </View>
            ))}

            <View style={styles.totalRow} wrap={false}>
              <Text style={[styles.totalLabel, cosmetrikStyles.totalLabel]}>
                {invoiceData.cosmetrikTotalLabel || "TOTAL"}
              </Text>
              <Text style={[styles.totalValue, cosmetrikStyles.totalValue]}>
                {formatRupiah(invoiceData.cosmetrikTotal)}
              </Text>
            </View>
          </View>

          {notes.length > 0 && (
            <View>
              <Text style={cosmetrikStyles.notesTitle}>Keterangan:</Text>
              <View style={cosmetrikStyles.notesList}>
                {notes.map((note, index) => (
                  <Text style={cosmetrikStyles.notesItem} key={index}>
                    {index + 1}.   {note}
                  </Text>
                ))}
              </View>
            </View>
          )}

          <Text style={styles.paymentInfo}>Diterbitkan Oleh,</Text>
          <Text style={styles.publisherName}>PT. BISNIS TEKNOLOGI CERDAS</Text>

          <View style={styles.bankTable}>
            <View style={styles.bankRow}>
              <Text style={styles.bankLabel}>Alamat</Text>
              <Text style={styles.bankValue}>: KCU Pantai Indah Kapuk</Text>
            </View>
            <View style={styles.bankRow}>
              <Text style={styles.bankLabel}>No. Rekening BCA</Text>
              <Text style={styles.bankValue}>: 865-0815310</Text>
            </View>
          </View>

          <View style={styles.signature} wrap={false}>
            <Text style={styles.signatureLabel}>Hormat kami,</Text>
            {isBarron ? (
              <View>
                <Image
                  src="/e-signature-cosmetrik.png"
                  style={styles.signatureImage}
                />
                <Text style={[styles.signatureName, cosmetrikStyles.signatureName]}>
                  {invoiceData.penandatangan.nama}
                </Text>
                <Text style={cosmetrikStyles.signatureTitle}>Direktur Utama</Text>
              </View>
            ) : (
              <View>
                <Text
                  style={[styles.signatureNameOnly, cosmetrikStyles.signatureName]}
                >
                  {invoiceData.penandatangan.nama}
                </Text>
              </View>
            )}
          </View>
        </View>
      </Page>
    </Document>
  );
};

export default CosmetrikInvoicePDF;
