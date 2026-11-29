import Terms from '../../../src/views/Terms';
import { metadataFor } from '../../../src/config/routes';

export const metadata = metadataFor('Terms · SaveBytes', 'The terms for using savebytes.in and SaveBytes Health.', '/terms');
export default function Page() {
  return <Terms />;
}
