from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from backend.database import get_db
from backend.models import Artifact
from backend.schemas import ArtifactResponse

router = APIRouter(prefix="/api/artifacts", tags=["Artifacts"])

@router.get("/session/{session_id}", response_model=List[ArtifactResponse])
def get_session_artifacts(session_id: str, db: Session = Depends(get_db)):
    """Retrieves all generated artifacts for a specific chat session."""
    artifacts = db.query(Artifact).filter(Artifact.session_id == session_id).order_by(Artifact.created_at.desc()).all()
    return artifacts

@router.get("/{artifact_id}", response_model=ArtifactResponse)
def get_artifact(artifact_id: str, db: Session = Depends(get_db)):
    """Retrieves a single artifact by ID."""
    artifact = db.query(Artifact).filter(Artifact.artifact_id == artifact_id).first()
    if not artifact:
        raise HTTPException(status_code=404, detail="Artifact not found")
    return artifact
