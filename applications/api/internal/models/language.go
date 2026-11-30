package models

type Language struct {
	ID          uint    `gorm:"primaryKey" json:"-"`
	UUID        string  `json:"id"`
	Name        string  `json:"name"`
	Level       string  `json:"level"`
	Description *string `json:"description"`
	Order       int     `json:"order"`
}

func (Language) TableName() string {
	return "languages"
}
