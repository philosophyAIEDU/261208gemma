import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/ui';

export default function NotFoundPage() {
  return (
    <PageHeader eyebrow="404" title="페이지를 찾을 수 없습니다" lead="주소가 바뀌었거나 아직 준비되지 않은 페이지입니다.">
      <Link to="/" className="btn-primary mt-6">홈으로 돌아가기</Link>
    </PageHeader>
  );
}
