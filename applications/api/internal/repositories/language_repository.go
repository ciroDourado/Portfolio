package repositories

import (
	"github.com/cirodourado/portfolio/applications/api/internal/models"
	"gorm.io/gorm"
)

type LanguageRepository interface {
	GetAll() ([]models.Language, error)
}

type GormLanguageRepository struct {
	db *gorm.DB
}

func NewGormLanguageRepository(db *gorm.DB) *GormLanguageRepository {
	return &GormLanguageRepository{db: db}
}

func (glr *GormLanguageRepository) GetAll() ([]models.Language, error) {
	var languages []models.Language

	result := glr.db.Order("\"order\" asc, name asc").Find(&languages)

	return languages, result.Error
}
