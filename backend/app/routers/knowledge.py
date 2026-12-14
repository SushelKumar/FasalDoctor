from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.models import KnowledgeArticle
from app.services.serializers import serialize_article

router = APIRouter(prefix="/api/knowledge", tags=["Knowledge Center"])


@router.get("")
def list_articles(
    category: Optional[str] = None,
    q: Optional[str] = None,
    db: Session = Depends(get_db),
):
    query = db.query(KnowledgeArticle)
    if category and category != "All":
        query = query.filter(KnowledgeArticle.category == category)
    items = query.order_by(KnowledgeArticle.published_at.desc()).all()
    if q and q.strip():
        needle = q.strip().lower()
        items = [
            a
            for a in items
            if needle in a.title_en.lower()
            or q in a.title_ur
            or needle in a.summary_en.lower()
            or needle in a.category.lower()
        ]
    return [serialize_article(a) for a in items]


@router.get("/{article_id}")
def get_article(article_id: str, db: Session = Depends(get_db)):
    art = (
        db.query(KnowledgeArticle)
        .filter((KnowledgeArticle.id == article_id) | (KnowledgeArticle.slug == article_id))
        .first()
    )
    if not art:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Article not found")
    return serialize_article(art)
