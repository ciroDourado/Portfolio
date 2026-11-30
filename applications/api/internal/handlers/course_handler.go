package handlers

import (
	"encoding/json"
	"net/http"
	"net/url"

	"github.com/cirodourado/portfolio/applications/api/internal/repositories"
)

type CourseHandler struct {
	courseRepository repositories.CourseRepository
	storageURL       *url.URL
}

func NewCourseHandler(courseRepository repositories.CourseRepository, storageURL *url.URL) *CourseHandler {
	return &CourseHandler{courseRepository: courseRepository, storageURL: storageURL}
}

func (ch *CourseHandler) GetAll(w http.ResponseWriter, r *http.Request) {
	courses, err := ch.courseRepository.GetAll()

	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	for i := range courses {
		if courses[i].CertificateURL != nil {
			certificateURL := ch.storageURL.JoinPath(*courses[i].CertificateURL).String()
			courses[i].CertificateURL = &certificateURL
		}
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(courses)
}
