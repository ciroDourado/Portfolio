package handlers

import (
	"encoding/json"
	"net/http"

	"github.com/cirodourado/portfolio/applications/api/internal/repositories"
)

type EducationHandler struct {
	educationRepository repositories.EducationRepository
}

func NewEducationHandler(educationRepository repositories.EducationRepository) *EducationHandler {
	return &EducationHandler{educationRepository: educationRepository}
}

func (eh *EducationHandler) GetAll(w http.ResponseWriter, r *http.Request) {
	education, err := eh.educationRepository.GetAll()

	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(education)
}
