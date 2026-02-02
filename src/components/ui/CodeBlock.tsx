import { cn } from '../../lib/utils';
import { CopyButton } from './CopyButton';

interface CodeBlockProps {
  code: string;
  language?: string;
  showCopy?: boolean;
  className?: string;
}

export function CodeBlock({
  code,
  language = 'html',
  showCopy = true,
  className,
}: CodeBlockProps) {
  return (
    <div className={cn('relative', className)}>
      <div className="bg-flux-black border border-flux-border rounded-sm overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2 bg-flux-dark border-b border-flux-border">
          <span className="text-[10px] font-mono text-flux-text uppercase tracking-wider">
            {language}
          </span>
          {showCopy && <CopyButton text={code} />}
        </div>

        {/* Code */}
        <pre className="p-4 overflow-x-auto custom-scrollbar">
          <code className="text-xs font-mono text-gray-300 whitespace-pre">
            {code}
          </code>
        </pre>
      </div>
    </div>
  );
}
