import React from "react";
import { Star, Quote } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const Testimonials = () => {
  const testimonials = [
    {
      id: 1,
      name: "Swapanil Shinde",
      location: "Mumbai, India",
      rating: 5,
      review:
        "I recently purchased a spring winding vintage HMT Himalaya watch from Tawakkal Watch, and I couldn’t be happier with the experience. The watch arrived in excellent condition—beautifully preserved, with that timeless charm only a classic HMT can offer. The mechanical movement is smooth and precise, and the winding action feels crisp and satisfying, just as it should in a vintage piece.Tawakkal Watch clearly knows how to care for these heritage timepieces. The packaging was secure, and the communication was prompt and professional throughout the process. It’s rare to find a seller who combines authenticity, quality, and service so well.Highly recommend for collectors or anyone who appreciates the legacy of Indian watchmaking!",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Rajesh",
      purchase: "HMT Himalaya watch",
      verified: true,
    },
    {
      id: 2,
      name: "Dawood Razauddin",
      location: "Mumbai, India",
      rating: 5,
      review:
        "When I got my hands on this HMT Himalaya Mechanical Vintage watch it became hard for me to believe that it's not brand new piece. This looks completely new plus the exhibition case back let's you peek in to the movement. The pride of wearing a watch which has movement made completely in India is unbeatable. I own a seiko presage too but this watch is going to be my everyday watch for a decent period of time if not forever. Thanks to the team of Tawakkal Watches for making it possible!",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Priya",
      purchase: "HMT Himalaya Mechanical Vintage",
      verified: true,
    },
    {
      id: 3,
      name: "Shadab Sarguru",
      location: "Mumbai, India",
      rating: 5,
      review:
        "Buying from Tawakkal Watches was a great experience. The team was very knowledgeable and patient with my questions. Friendly and highly competent folks.I have personally visited the shop. The amount of efforts is laid down to bring these time piece alive the tremendous.Regarding the watch i bought seiko, it is a beautiful piece.Excellent…I would give them my highest recommendation!",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Arjun",
      purchase: "Seiko",
      verified: true,
    },
    {
      id: 4,
      name: "Sanket Damania",
      location: "Mumbai, India",
      rating: 5,
      review:
        "Yes you heard it right, Tawakkal Watches in Mumbai is where I recently bought Seiko and HMT watches, and I'm really pleased with my buy! The staff, who were informed, amiable, and keen to assist me in finding the ideal watches, provided excellent service. The HMT watch adds a hint of vintage charm and nostalgia, while the Seiko watch I selected is notable for its accuracy and elegant appearance. Both watches are quite well made, and I'm happy that I bought them. I heartily endorse Tawakkal Watches for their wonderful collection and outstanding service.Also thanks to Aziz bhai who made my purchase easy and hassle free. The watches are top notch.",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Kavya",
      purchase: "Seiko",
      verified: true,
    },
  ];

  const googleReviews = {
    averageRating: 4.8,
    totalReviews: 784,
    fiveStars: 600,
    fourStars: 140,
    threeStars: 44,
    twoStars: 0,
    oneStars: 0,
  };

  return (
    <section className="py-20 bg-background-light text-foreground-light">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-6">What Our Customers Say</h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Don't just take our word for it. Here's what our valued customers have to say about their experience with
            Lovable Timepieces
          </p>
        </div>

        {/* Google Reviews Summary */}
        <div className="bg-background-dark rounded-2xl p-8 mb-16 shadow-elegant">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <div className="flex space-x-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-6 h-6 fill-gold-accent text-gold-accent" />
                ))}
              </div>
              <span className="text-3xl font-bold text-foreground-dark">{googleReviews.averageRating}</span>
            </div>

            <p className="text-lg text-foreground-dark mb-6">
              Based on{" "}
              <span className="font-semibold text-gold-accent">{googleReviews.totalReviews.toLocaleString()}</span>{" "}
              Google Reviews
            </p>

            {/* Rating Breakdown */}
            <div className="max-w-md mx-auto">
              {[
                { stars: 5, count: googleReviews.fiveStars },
                { stars: 4, count: googleReviews.fourStars },
                { stars: 3, count: googleReviews.threeStars },
                { stars: 2, count: googleReviews.twoStars },
                { stars: 1, count: googleReviews.oneStars },
              ].map((item) => (
                <div key={item.stars} className="flex items-center space-x-3 mb-2 ">
                  <span className="text-sm font-medium w-8 text-foreground-dark">{item.stars}★</span>
                  <div className="flex-1 bg-muted rounded-full h-2">
                    <div
                      className="bg-gold-accent h-2 rounded-full transition-all duration-500"
                      style={{ width: `${(item.count / googleReviews.totalReviews) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm text-muted-foreground w-12">{item.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Customer Testimonials */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {testimonials.map((testimonial) => (
            <div
              key={testimonial.id}
              className="bg-background-dark rounded-xl shadow-card hover:shadow-elegant transition-luxury p-6"
            >
              {/* Quote Icon */}
              <div className="mb-4">
                <Quote className="w-8 h-8 text-gold-accent/30" />
              </div>

              {/* Rating */}
              <div className="flex space-x-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-gold-accent text-gold-accent" />
                ))}
              </div>

              {/* Review Text */}
              <p className="text-foreground-dark mb-6 text-sm leading-relaxed">"{testimonial.review}"</p>

              {/* Purchase Info */}
              <div className="mb-4 p-3 bg-accent/10 rounded-lg">
                <p className="text-xs font-medium text-gold-accent mb-1">Verified Purchase</p>
                <p className="text-sm font-medium text-foreground-dark">{testimonial.purchase}</p>
              </div>

              {/* Customer Info */}
              <div className="flex items-center space-x-3">
                <Avatar className="w-10 h-10">
                  <AvatarImage src={testimonial.avatar} alt={testimonial.name} />
                  <AvatarFallback>
                    {testimonial.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1">
                  <p className="font-semibold text-sm text-foreground-dark">{testimonial.name}</p>
                  <p className="text-xs text-muted-foreground">{testimonial.location}</p>
                </div>

                {testimonial.verified && (
                  <div className="text-success">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* CTA Section */}
        <div className="text-center mt-16">
          <p className="text-foreground-light mb-6">
            Join thousands of satisfied customers who trust Lovable for their timepiece needs
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="#"
              className="inline-flex items-center justify-center px-6 py-3 bg-card border-2 text-foreground-dark rounded-lg bg-foreground hover:bg-accent/90 hover:text-background transition-all"
            >
              Read All Reviews on Google
            </a>
            <a
              href="https://admin.trustindex.io/api/googleWriteReview?place-id=ChIJM0xn4jzO5zsRnVqCmcSpE3E"
              className="inline-flex items-center justify-center px-6 py-3 text-accent-foreground bg-accent/90 rounded-lg hover:bg-foreground transition-colors"
            >
              Share Your Experience
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
