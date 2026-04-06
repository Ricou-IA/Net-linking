import { useState } from 'react';
import { connectorsService, PROVIDERS } from '@/services/connectors.service';
import { useConnectors } from '@/hooks/useConnectors';
import { Button } from '@/components/ui/Button';
import { Radar, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

export function CrawlButton({ projectId, onComplete }) {
  const { data: connectors } = useConnectors(projectId);
  const [crawling, setCrawling] = useState(false);
  const [result, setResult] = useState(null);

  const activeConnectors = connectors?.filter(c => c.is_active) || [];

  if (!activeConnectors.length) return null;

  async function handleCrawl() {
    setCrawling(true);
    setResult(null);

    // Crawl with the first active connector
    const connector = activeConnectors[0];
    const { data, error } = await connectorsService.crawlBacklinks(projectId, connector.provider);

    setCrawling(false);

    if (error) {
      setResult({ type: 'error', message: error });
    } else {
      setResult({
        type: 'success',
        message: `${data.new_imported} nouveaux backlinks importés (${data.duplicates_skipped} doublons ignorés)`,
      });
      if (data.new_imported > 0 && onComplete) {
        onComplete();
      }
    }

    // Clear result after 8s
    setTimeout(() => setResult(null), 8000);
  }

  const providerName = PROVIDERS.find(p => p.id === activeConnectors[0]?.provider)?.name || 'API';

  return (
    <div className="flex items-center gap-3">
      <Button
        variant="accent"
        size="sm"
        onClick={handleCrawl}
        disabled={crawling}
      >
        {crawling ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Crawl en cours...
          </>
        ) : (
          <>
            <Radar className="h-4 w-4" />
            Crawler via {providerName}
          </>
        )}
      </Button>

      {result && (
        <div className={`flex items-center gap-1.5 text-sm ${
          result.type === 'success' ? 'text-success' : 'text-danger'
        }`}>
          {result.type === 'success' ? (
            <CheckCircle className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          <span>{result.message}</span>
        </div>
      )}
    </div>
  );
}
