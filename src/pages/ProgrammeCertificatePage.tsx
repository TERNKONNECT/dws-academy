import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Download, Loader2 } from "lucide-react";
import MainLayout from "@/components/layouts/MainLayout";
import { Button } from "@/components/ui/button";
import Certificate from "@/components/certificate/Certificate";
import { downloadCertificateImage, downloadCertificatePdf } from "@/components/certificate/downloadCertificate";
import { errorMessage, programmesApi, type ProgrammeCertificate } from "@/api/programmes";

const CERT_WIDTH = 1123;
const CERT_HEIGHT = 794;

const formatDate = (iso?: string) =>
  new Date(iso ?? Date.now()).toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric" });

/** The whole-programme certificate, once every module of the programme is finished. */
const ProgrammeCertificatePage = () => {
  const { id } = useParams<{ id: string }>();
  const [certificate, setCertificate] = useState<ProgrammeCertificate | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"" | "pdf" | "image">("");
  const certRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (!id) return;
    programmesApi
      .getCertificate(id)
      .then((r) => setCertificate(r.certificate))
      .catch((err) => setError(errorMessage(err, "Your programme certificate is not ready yet.")));
  }, [id]);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const fit = () => {
      const style = getComputedStyle(box);
      const inner = box.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      setScale(Math.min(1, inner / CERT_WIDTH));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    return () => observer.disconnect();
  }, [certificate]);

  const download = async (kind: "pdf" | "image") => {
    if (!certRef.current || !certificate) return;
    setBusy(kind);
    const base = `${certificate.programmeName.replace(/[^a-z0-9]+/gi, "-")}-certificate`;
    try {
      if (kind === "pdf") await downloadCertificatePdf(certRef.current, `${base}.pdf`);
      else await downloadCertificateImage(certRef.current, `${base}.png`);
    } finally {
      setBusy("");
    }
  };

  if (error) {
    return (
      <MainLayout>
        <div className="container space-y-4 py-20 text-center">
          <h1 className="text-xl font-semibold">Programme certificate not ready yet</h1>
          <p className="text-muted-foreground">{error}</p>
          <Link to="/my-programme">
            <Button className="rounded-full font-bold">Back to My Programme</Button>
          </Link>
        </div>
      </MainLayout>
    );
  }

  if (!certificate) {
    return (
      <MainLayout>
        <div className="container py-20 text-center text-muted-foreground">Loading…</div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="container space-y-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link to="/my-programme" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to My Programme
          </Link>
          <div className="flex gap-2">
            <Button onClick={() => download("image")} disabled={busy !== ""} variant="outline" className="gap-2">
              {busy === "image" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              Save as Image
            </Button>
            <Button onClick={() => download("pdf")} disabled={busy !== ""} className="gap-2">
              {busy === "pdf" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              Save as PDF
            </Button>
          </div>
        </div>
        <div ref={boxRef} className="w-full rounded-lg border bg-muted/30 p-3 sm:p-6">
          <div className="mx-auto overflow-hidden" style={{ width: CERT_WIDTH * scale, height: CERT_HEIGHT * scale }}>
            <div data-cert-scale style={{ width: CERT_WIDTH, transform: `scale(${scale})`, transformOrigin: "top left" }}>
              <Certificate
                ref={certRef}
                studentName={certificate.studentName}
                courseName={certificate.programmeName}
                completionDate={formatDate(certificate.issuedAt)}
                certificateId={certificate.certificateId}
              />
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default ProgrammeCertificatePage;
