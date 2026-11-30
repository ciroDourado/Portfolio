package handlers

import (
	"encoding/json"
	"net/http"

	"github.com/cirodourado/portfolio/applications/api/internal/repositories"
)

type LanguageHandler struct {
	languageRepository repositories.LanguageRepository
}

func NewLanguageHandler(languageRepository repositories.LanguageRepository) *LanguageHandler {
	return &LanguageHandler{languageRepository: languageRepository}
}

func (lh *LanguageHandler) GetAll(w http.ResponseWriter, r *http.Request) {
	languages, err := lh.languageRepository.GetAll()

	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(languages)
}
