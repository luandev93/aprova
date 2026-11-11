package billing

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"
)

const (
	AsaasSandboxBaseURL    = "https://api-sandbox.asaas.com/v3"
	AsaasProductionBaseURL = "https://api.asaas.com/v3"
	AsaasCheckoutPageURL   = "https://asaas.com/checkoutSession/show"
	defaultAsaasUserAgent  = "APROVA/1.0 (billing sandbox)"
	maxAsaasErrorBodyBytes = 4096
)

type AsaasClient struct {
	baseURL   string
	apiKey    string
	userAgent string
	http      *http.Client
}

type AsaasCheckoutRequest struct {
	ExternalReference string
	ItemName          string
	ItemDescription   string
	AmountCents       int32
	MinutesToExpire   int
	SuccessURL        string
	CancelURL         string
	ExpiredURL        string
}

type AsaasCheckout struct {
	ID string `json:"id"`
}

type asaasCheckoutPayload struct {
	BillingTypes      []string              `json:"billingTypes"`
	ChargeTypes       []string              `json:"chargeTypes"`
	MinutesToExpire   int                   `json:"minutesToExpire"`
	ExternalReference string                `json:"externalReference"`
	Callback          asaasCheckoutCallback `json:"callback"`
	Items             []asaasCheckoutItem   `json:"items"`
}

type asaasCheckoutCallback struct {
	SuccessURL string `json:"successUrl"`
	CancelURL  string `json:"cancelUrl"`
	ExpiredURL string `json:"expiredUrl"`
}

type asaasCheckoutItem struct {
	Name        string      `json:"name"`
	Description string      `json:"description,omitempty"`
	Quantity    int         `json:"quantity"`
	Value       json.Number `json:"value"`
}

func NewAsaasSandboxClient(apiKey string, httpClient *http.Client) (*AsaasClient, error) {
	return newAsaasClient(AsaasSandboxBaseURL, apiKey, defaultAsaasUserAgent, httpClient)
}

// IsProduction reports the explicitly selected provider environment, not a
// substitute for verifying credentials, webhook delivery and a real checkout.
func (c *AsaasClient) IsProduction() bool {
	return c != nil && c.baseURL == AsaasProductionBaseURL
}

// NewAsaasClient selects only official API endpoints. The legacy/default
// environment remains sandbox; production requires an explicit configuration.
func NewAsaasClient(apiKey, environment string, httpClient *http.Client) (*AsaasClient, error) {
	switch strings.ToLower(strings.TrimSpace(environment)) {
	case "", "sandbox":
		return NewAsaasSandboxClient(apiKey, httpClient)
	case "production":
		return newAsaasClient(AsaasProductionBaseURL, apiKey, "APROVA/1.0 (billing production)", httpClient)
	default:
		return nil, errors.New("ASAAS_ENVIRONMENT must be sandbox or production")
	}
}

func CheckoutURL(checkoutID string) (string, error) {
	checkoutID = strings.TrimSpace(checkoutID)
	if checkoutID == "" {
		return "", errors.New("checkout id is required")
	}
	parsed, err := url.Parse(AsaasCheckoutPageURL)
	if err != nil {
		return "", fmt.Errorf("parse checkout page URL: %w", err)
	}
	query := parsed.Query()
	query.Set("id", checkoutID)
	parsed.RawQuery = query.Encode()
	return parsed.String(), nil
}

func newAsaasClient(baseURL, apiKey, userAgent string, httpClient *http.Client) (*AsaasClient, error) {
	baseURL = strings.TrimRight(strings.TrimSpace(baseURL), "/")
	apiKey = strings.TrimSpace(apiKey)
	userAgent = strings.TrimSpace(userAgent)
	if baseURL == "" {
		return nil, errors.New("asaas base URL is required")
	}
	parsed, err := url.Parse(baseURL)
	if err != nil || parsed.Scheme == "" || parsed.Host == "" {
		return nil, errors.New("invalid asaas base URL")
	}
	if apiKey == "" {
		return nil, errors.New("asaas API key is required")
	}
	if userAgent == "" {
		return nil, errors.New("asaas user agent is required")
	}
	if httpClient == nil {
		httpClient = &http.Client{Timeout: 15 * time.Second}
	}
	return &AsaasClient{
		baseURL:   baseURL,
		apiKey:    apiKey,
		userAgent: userAgent,
		http:      httpClient,
	}, nil
}

func (c *AsaasClient) CreateCheckout(ctx context.Context, input AsaasCheckoutRequest) (AsaasCheckout, error) {
	if c == nil {
		return AsaasCheckout{}, errors.New("asaas client is nil")
	}
	if err := validateAsaasCheckoutRequest(input); err != nil {
		return AsaasCheckout{}, err
	}

	payload := asaasCheckoutPayload{
		BillingTypes:      []string{"PIX", "CREDIT_CARD"},
		ChargeTypes:       []string{"DETACHED"},
		MinutesToExpire:   input.MinutesToExpire,
		ExternalReference: input.ExternalReference,
		Callback: asaasCheckoutCallback{
			SuccessURL: input.SuccessURL,
			CancelURL:  input.CancelURL,
			ExpiredURL: input.ExpiredURL,
		},
		Items: []asaasCheckoutItem{{
			Name:        input.ItemName,
			Description: input.ItemDescription,
			Quantity:    1,
			Value:       centsAsJSONNumber(input.AmountCents),
		}},
	}

	body, err := json.Marshal(payload)
	if err != nil {
		return AsaasCheckout{}, fmt.Errorf("encode asaas checkout: %w", err)
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, c.baseURL+"/checkouts", bytes.NewReader(body))
	if err != nil {
		return AsaasCheckout{}, fmt.Errorf("build asaas checkout request: %w", err)
	}
	req.Header.Set("accept", "application/json")
	req.Header.Set("content-type", "application/json")
	req.Header.Set("user-agent", c.userAgent)
	req.Header.Set("access_token", c.apiKey)

	resp, err := c.http.Do(req)
	if err != nil {
		return AsaasCheckout{}, fmt.Errorf("create asaas checkout: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode < http.StatusOK || resp.StatusCode >= http.StatusMultipleChoices {
		_, _ = io.Copy(io.Discard, io.LimitReader(resp.Body, maxAsaasErrorBodyBytes))
		return AsaasCheckout{}, fmt.Errorf("asaas checkout returned HTTP %d", resp.StatusCode)
	}

	var checkout AsaasCheckout
	decoder := json.NewDecoder(io.LimitReader(resp.Body, 1<<20))
	if err := decoder.Decode(&checkout); err != nil {
		return AsaasCheckout{}, fmt.Errorf("decode asaas checkout response: %w", err)
	}
	if strings.TrimSpace(checkout.ID) == "" {
		return AsaasCheckout{}, errors.New("asaas checkout response missing id")
	}
	return checkout, nil
}

func validateAsaasCheckoutRequest(input AsaasCheckoutRequest) error {
	if strings.TrimSpace(input.ExternalReference) == "" {
		return errors.New("external reference is required")
	}
	if strings.TrimSpace(input.ItemName) == "" {
		return errors.New("item name is required")
	}
	if input.AmountCents <= 0 {
		return errors.New("amount must be positive")
	}
	if input.MinutesToExpire < 10 || input.MinutesToExpire > 1440 {
		return errors.New("minutes to expire must be between 10 and 1440")
	}
	for name, raw := range map[string]string{
		"success URL": input.SuccessURL,
		"cancel URL":  input.CancelURL,
		"expired URL": input.ExpiredURL,
	} {
		parsed, err := url.ParseRequestURI(raw)
		if err != nil || (parsed.Scheme != "http" && parsed.Scheme != "https") || parsed.Host == "" {
			return fmt.Errorf("invalid %s", name)
		}
	}
	return nil
}

func centsAsJSONNumber(cents int32) json.Number {
	whole := cents / 100
	fraction := cents % 100
	return json.Number(fmt.Sprintf("%d.%02d", whole, fraction))
}
