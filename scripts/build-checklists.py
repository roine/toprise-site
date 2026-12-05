#!/usr/bin/env python3
"""Builds the four rental checklist pages (Australia, UK, US, Canada) from one template.

Each country gets its own URL, words and rules; layout, scripts and the Toprise example are shared.
Run from the repo root: python3 scripts/build-checklists.py
Edit the text here, not in the generated index.html files.
"""
import json
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://toprise.app"
CSS = "/style.css?v=4c1d7e20"
BADGE_HREF = "https://apps.apple.com/app/id6840506808"
STORE_NOTE = "Toprise is on the App Store in Australia, Canada, the UK and the US."

# Order of the country links on every page.
ORDER = ["au", "gb", "us", "ca"]


def item(name, title, body):
    return (name, title, body)


def tick(section, name, points, why, must=False):
    """One item of a page's Toprise list. must with negative points means must avoid; negative alone, a drawback."""
    out = {"section": section, "name": name, "points": points, "why": why}
    if must:
        out["must"] = True
    return out


# The full list the app gets from a page's "Add to Toprise" button (format: tickd repo,
# docs/superpowers/specs/2026-12-05-website-list-import-design.md). It is written for scoring
# each place, so it differs from the visible checklist. The id is never reused.
AU_APP_LIST = {
    "v": 1,
    "id": "rental-inspection-au",
    "name": "Rental inspection",
    "locale": "en-AU",
    "items": [
        tick("Deal-breakers", "Damp or mould", -8, "Hard to fix and bad for your health.", must=True),
        tick("Deal-breakers", "Leaks or water stains", -6, "Water damage spreads, and repairs drag on."),
        tick("Deal-breakers", "Signs of pests", -6, "Droppings or traps mean it's ongoing.", must=True),
        tick("Deal-breakers", "Heating that works", 5, "Turn it on: you'll live with it all winter.", must=True),
        tick("Deal-breakers", "Cooling that works", 4, "Summers are long; check it runs."),
        tick("Light and air", "Good natural light", 5, "Bright rooms feel bigger and cost less to light."),
        tick("Light and air", "Air flows through", 3, "Opposite windows keep it fresh."),
        tick("Light and air", "Blinds or curtains in bedrooms", 2, "Saves buying your own."),
        tick("Light and air", "Condensation on windows", -3, "A sign of damp to come."),
        tick("Kitchen and bathroom", "Good water pressure and hot water", 4, "Run the shower for a minute."),
        tick("Kitchen and bathroom", "Cooktop and oven work", 3, "Turn each burner on."),
        tick("Kitchen and bathroom", "Enough bench and cupboard space", 3, "You'll cook here every day."),
        tick("Kitchen and bathroom", "Laundry inside", 3, "No trips to a shared one."),
        tick("Space and storage", "Bedrooms fit your furniture", 5, "Measure: will your bed fit with room to walk?", must=True),
        tick("Space and storage", "Built-in wardrobes", 3, "Saves buying and moving wardrobes."),
        tick("Space and storage", "Extra storage", 2, "Somewhere for the vacuum and suitcases."),
        tick("Space and storage", "Outdoor space", 3, "A balcony or yard you'd use."),
        tick("Noise and neighbourhood", "Street noise", -4, "Listen with the windows open."),
        tick("Noise and neighbourhood", "Shared areas clean and kept up", 2, "Shows how the building is run."),
        tick("Noise and neighbourhood", "Commute that works for you", 5, "Check it at the time you'd travel."),
        tick("Phone, internet and power", "Good mobile reception", 3, "Check each room, not just the door."),
        tick("Phone, internet and power", "Internet ready", 3, "Look up the address on the nbn website."),
        tick("Phone, internet and power", "Enough power points", 2, "Count them where your desk and TV go."),
        tick("Safety and security", "Locks on doors and windows", 4, "Ask for keys to every lock."),
        tick("Safety and security", "Secure entry", 3, "An intercom or locked lobby."),
        tick("Safety and security", "Working smoke alarms", 4, "A legal must in every state.", must=True),
    ],
}


COUNTRIES = {
    "au": dict(
        path="/rental-inspection-checklist/",
        lang="en-AU",
        app_list=AU_APP_LIST,
        label="Australia",
        title="Rental inspection checklist for Australian renters",
        h1="Rental inspection checklist",
        og_title="Rental inspection checklist",
        description="What to look for when inspecting a rental: a tickable checklist for an open for inspection, from damp and cooling to water pressure and phone reception, plus how to compare rentals afterwards.",
        lead="An open for inspection lasts fifteen minutes, and on a busy Saturday you might see five. Tick your way through this list at each one, so you don't leave without checking what matters.",
        form_label="Rental inspection checklist",
        ticked="ticked",
        clear="Clear ticks",
        saved="Your ticks are saved in this browser only, on this device. Nothing is sent anywhere.",
        sections=[
            ("before", "Before you go", [
                item("dealbreakers", "Decide your deal-breakers.", "Two or three things that rule a place out however good the rest is: pets refused, no second bedroom, more than 15 minutes' walk from a train."),
                item("commute", "Check the commute.", "Look up the trip to work or uni at the time you'd actually travel, not on a Sunday."),
                item("charged", "Charge your phone.", "You'll use it for photos, the torch, a compass and checking reception."),
            ]),
            ("first", "Deal-breakers to look for first", [
                item("damp", "Damp and mould.", "Sniff for a musty smell. Look at ceilings in the bathroom and bedrooms, around window frames, and inside built-in wardrobes on outside walls. Fresh paint on one patch of ceiling can be hiding a stain."),
                item("leaks", "Leaks.", "Open the cupboards under the kitchen and bathroom sinks and look for water marks or a swollen base."),
                item("pests", "Pests.", "Droppings in the back of cupboards, ant trails, or bait stations left behind."),
                item("heating", "Heating that works.", "Find the heater in the living area and ask whether it's been serviced. A place that's freezing in July is hard to fix with a fan heater."),
                item("cooling", "Cooling that works.", "Is there an air conditioner or ceiling fans in the living area and bedrooms? A west-facing room with no shade is an oven in February."),
            ]),
            ("light", "Light and air", [
                item("sun", "Natural light.", "Open your phone's compass. In Australia, north-facing living rooms get the most winter sun; south-facing rooms stay darker and cooler."),
                item("airflow", "Air flow.", "Can you open windows on two sides for a cross-breeze? Do the bathroom and kitchen have exhaust fans that vent outside?"),
                item("blinds", "Blinds or curtains.", "Bedrooms and living areas should have coverings that close properly, block light and give privacy."),
                item("condensation", "Condensation.", "Water pooling on the inside of window sills, or black marks on the seals, means the place gets damp in winter."),
            ]),
            ("kitchen", "Kitchen and bathroom", [
                item("water", "Water pressure and hot water.", "Run the kitchen tap and the shower for 30 seconds. Ask what kind of hot water system it is and how big."),
                item("cooking", "Cooking.", "Count the burners, check the oven door seals, and note whether the cooktop is gas or electric."),
                item("benches", "Bench and cupboard space.", "Enough for how you actually cook? Room for a fridge your size, and a dishwasher if you have one?"),
                item("laundry", "Laundry.", "Where does the washing machine go, and is there somewhere to dry clothes?"),
            ]),
            ("space", "Space and storage", [
                item("bedrooms", "Bedroom sizes.", "Will your bed fit with room to walk around it? Use your phone's measuring app if you're unsure."),
                item("wardrobes", "Built-in wardrobes.", "In every bedroom, or only the main one?"),
                item("storage", "Storage.", "A linen cupboard, a storage cage or a shed for bikes and suitcases."),
                item("outdoor", "Outdoor space.", "A balcony or courtyard, and whether it gets sun."),
            ]),
            ("noise", "Noise and neighbourhood", [
                item("street", "Street noise.", "Close the windows and listen, then open them. Note trams, trains, a busy road, a bar downstairs or a flight path."),
                item("shared", "Shared areas.", "The state of the entry, stairs, bin room and letterboxes tells you how the building is looked after."),
                item("transport", "Getting around.", "Walking time to public transport and shops, and off-street parking if you need it."),
            ]),
            ("power", "Phone, internet and power", [
                item("reception", "Mobile reception.", "Check the bars in the bedroom and living room, not just at the front door."),
                item("nbn", "Internet.", 'Look up the address on the <a href="https://www.nbnco.com.au/">nbn website</a> before you apply, to see what connection it has.'),
                item("points", "Power points.", "Enough in the living room and bedrooms, and where you'd want a desk and the TV."),
            ]),
            ("security", "Safety and security", [
                item("locks", "Locks.", "Deadlocks on the front and back doors, and latches on windows that open."),
                item("entry", "Entry.", "A locked building entry, an intercom, and lighting on the path to your door."),
                item("alarms", "Smoke alarms.", "Is there one on each level, and when were they last tested?"),
            ]),
            ("agent", "Questions to ask the agent", [
                item("lease", "Lease and move-in date.", "How long is the lease, and when is the place available?"),
                item("rent", "Rent and bond.", "Is the advertised rent the rent? How much is the bond, and when will I get the condition report?"),
                item("pets", "Pets and pictures.", "Are pets allowed? Can I hang pictures?"),
                item("works", "Repairs.", "Are any repairs or building works planned?"),
                item("bills", "Bills.", "Which bills are in my name, and is water charged separately?"),
            ]),
        ],
        rules='<strong>Renting in Victoria?</strong> Rentals there must meet minimum standards: for example, an energy-efficient fixed heater in good working order in the main living area, deadlocks on external entry doors, latches on windows that open, curtains or blinds in bedrooms and living areas, and rooms free from mould and damp caused by the building. From 1 March 2027, new leases also need efficient cooling in the main living area and ceiling insulation. A landlord who wants to refuse a pet has to get an order from VCAT. See the full list at <a href="https://www.consumer.vic.gov.au/housing/renting/repairs-alterations-safety-and-pets/minimum-standards/minimum-standards-for-rental-properties">Consumer Affairs Victoria</a>. Other states set their own rules: see <a href="https://www.nsw.gov.au/housing-and-construction/renting-a-place-to-live">NSW Fair Trading</a>, Queensland\'s <a href="https://www.rta.qld.gov.au/">RTA</a>, or your state\'s tenancy authority. Rent bidding is banned in Victoria, NSW and Queensland: the advertised rent is the rent.',
        place="rental",
        places="rentals",
        visit="inspection",
        tick_verb="tick it in the room",
        ticked_on_spot="ticked on the spot at every inspection",
        example_h2="An example: four units in one Saturday",
        example_intro="Here's a short list for a rental unit, with its points:",
        application="you can say so in your application",
    ),
    "gb": dict(
        path="/uk/flat-viewing-checklist/",
        lang="en-GB",
        label="UK",
        title="Flat viewing checklist: what to check when viewing a rental · UK",
        h1="Flat viewing checklist",
        og_title="Flat viewing checklist",
        description="What to check when viewing a rented flat or house in the UK: a tickable checklist from damp and boilers to broadband and council tax, plus how to compare places afterwards.",
        lead="A viewing can last ten minutes, sometimes with other people in the room, and on a busy Saturday you might see five. Tick your way through this list at each one, so you don't leave without checking what matters.",
        form_label="Flat viewing checklist",
        ticked="ticked",
        clear="Clear ticks",
        saved="Your ticks are saved in this browser only, on this device. Nothing is sent anywhere.",
        sections=[
            ("before", "Before you go", [
                item("dealbreakers", "Decide your deal-breakers.", "Two or three things that rule a place out however good the rest is: no pets, no second bedroom, more than 15 minutes' walk from a station."),
                item("commute", "Check the commute.", "Look up the journey to work or uni at the time you'd actually travel, not on a Sunday."),
                item("charged", "Charge your phone.", "You'll use it for photos, the torch, a compass and checking signal."),
            ]),
            ("first", "Deal-breakers to look for first", [
                item("damp", "Damp and mould.", "Sniff for a musty smell. Look at ceilings in the bathroom and bedrooms, around window frames, behind furniture on outside walls and inside fitted wardrobes. Fresh paint on one patch of wall can be hiding a stain."),
                item("leaks", "Leaks.", "Open the cupboards under the kitchen and bathroom sinks and look for water marks or a swollen base."),
                item("pests", "Pests.", "Mouse droppings in the back of cupboards, or traps and bait boxes left behind."),
                item("heating", "Heating that works.", "Is it gas central heating? How old is the boiler, and when was it last serviced? A place that's freezing in January is hard to fix with a plug-in heater."),
            ]),
            ("light", "Light and warmth", [
                item("sun", "Natural light.", "Open your phone's compass. In the UK, south-facing rooms get the most sun; north-facing rooms stay darker and colder."),
                item("epc", "Energy rating.", 'Look up the EPC on the <a href="https://www.gov.uk/find-energy-certificate">government register</a>. A low rating means higher bills.'),
                item("glazing", "Windows.", "Double glazing that closes properly, with no draughts round the frames."),
                item("condensation", "Condensation.", "Water on the inside of the windows, or black marks on the seals and walls, means the place gets damp in winter. Do the bathroom and kitchen have extractor fans?"),
            ]),
            ("kitchen", "Kitchen and bathroom", [
                item("water", "Water pressure and hot water.", "Run the kitchen tap and the shower for 30 seconds. Is the hot water from a combi boiler or a tank?"),
                item("cooking", "Cooking.", "Check the hob and the oven door seals, and note whether it's gas or electric."),
                item("benches", "Worktop and cupboard space.", "Enough for how you actually cook? Room for a fridge your size?"),
                item("laundry", "Washing.", "Is there a washing machine, and somewhere to dry clothes that won't make the place damp?"),
            ]),
            ("space", "Space and storage", [
                item("bedrooms", "Bedroom sizes.", "Will your bed fit with room to walk round it? Use your phone's measuring app if you're unsure."),
                item("wardrobes", "Wardrobes.", "Fitted wardrobes in the bedrooms, or room for your own?"),
                item("storage", "Storage.", "Somewhere for the hoover, bikes and suitcases: a cupboard, the loft or a shed."),
                item("outdoor", "Outdoor space.", "A garden or balcony, and whether it gets sun."),
            ]),
            ("noise", "Noise and neighbourhood", [
                item("street", "Street noise.", "Close the windows and listen, then open them. Note trains, a busy road, a pub downstairs or a flight path."),
                item("shared", "Shared areas and bins.", "The state of the entrance, stairs and bin store tells you how the building is looked after. Where do the bins and recycling go?"),
                item("transport", "Getting around.", "Walking time to the station, bus stops and shops, and whether parking needs a residents' permit."),
            ]),
            ("power", "Phone, broadband and power", [
                item("reception", "Mobile signal.", "Check the bars in the bedroom and living room, not just at the front door."),
                item("nbn", "Broadband.", 'Check the postcode on <a href="https://www.ofcom.org.uk/phones-and-broadband/coverage-and-speeds/ofcom-checker">Ofcom\'s checker</a> to see what speeds and full fibre are available.'),
                item("meters", "Meters and sockets.", "Are the gas and electricity meters prepayment? Enough sockets in the living room and bedrooms?"),
            ]),
            ("security", "Safety and security", [
                item("locks", "Locks.", "Good locks on the front and back doors, and locks on windows that open."),
                item("entry", "Entry.", "A locked front door to the building, an entry phone, and lighting on the way in."),
                item("alarms", "Alarms.", "A smoke alarm on every floor, and a carbon monoxide alarm in any room with a boiler or gas fire."),
            ]),
            ("agent", "Questions to ask the letting agent or landlord", [
                item("lease", "Move-in date.", "When is the place available?"),
                item("rent", "Rent and deposit.", "Is the rent fixed at the advertised price? How much is the deposit, and which scheme will protect it?"),
                item("pets", "Pets and pictures.", "Can I have a pet? Can I hang pictures?"),
                item("works", "Repairs and paperwork.", "Are any repairs planned? Can I see the gas safety certificate and the electrical report?"),
                item("bills", "Bills.", "Which council tax band is it, and which bills are mine: energy, water, broadband, TV licence? If you'd be sharing, is it a licensed HMO?"),
            ]),
        ],
        rules='<strong>Renting in England?</strong> Your landlord must protect your deposit in a government-approved scheme within 30 days, give you a gas safety certificate every year, have the electrics checked at least every five years, and let only homes with an energy rating (EPC) of E or above. There must be a smoke alarm on every storey and a carbon monoxide alarm in any room with a fixed fuel-burning appliance, such as a boiler. Under the Renters\' Rights Act, landlords and agents can\'t accept offers above the advertised rent, and can ask for no more than one month\'s rent in advance. See <a href="https://www.gov.uk/private-renting">GOV.UK: private renting</a>. Scotland, Wales and Northern Ireland have their own rules.',
        place="flat",
        places="flats",
        visit="viewing",
        tick_verb="tick it in the room",
        ticked_on_spot="ticked on the spot at every viewing",
        example_h2="An example: four flats in one Saturday",
        example_intro="Here's a short list for a rented flat, with its points:",
        application="you can say so when you apply",
    ),
    "us": dict(
        path="/us/apartment-viewing-checklist/",
        lang="en-US",
        label="US",
        title="Apartment viewing checklist: what to check when touring a rental · US",
        h1="Apartment viewing checklist",
        og_title="Apartment viewing checklist",
        description="What to look for when touring an apartment: a checklist from mold and AC to laundry, pests and move-in costs, plus how to compare apartments afterwards.",
        lead="An apartment tour lasts fifteen minutes, and on a busy weekend you might see five. Check your way through this list at each one, so you don't leave without looking at what matters.",
        form_label="Apartment viewing checklist",
        ticked="checked",
        clear="Clear checks",
        saved="Your checks are saved in this browser only, on this device. Nothing is sent anywhere.",
        sections=[
            ("before", "Before you go", [
                item("dealbreakers", "Decide your deal-breakers.", "Two or three things that rule a place out however good the rest is: no pets, no second bedroom, more than 15 minutes from work or transit."),
                item("commute", "Check the commute.", "Look up the trip to work or school at the time you'd actually travel, not on a Sunday."),
                item("charged", "Charge your phone.", "You'll use it for photos, the flashlight, a compass and checking reception."),
            ]),
            ("first", "Deal-breakers to look for first", [
                item("damp", "Mold and moisture.", "Sniff for a musty smell. Look at ceilings in the bathroom and bedrooms, around window frames, and inside closets on outside walls. Fresh paint on one patch of ceiling can be hiding a stain."),
                item("leaks", "Leaks.", "Open the cabinets under the kitchen and bathroom sinks and look for water marks or a swollen base."),
                item("pests", "Pests.", "Droppings in the back of cabinets, roaches, signs of bedbugs on mattress seams or baseboards, or traps left behind."),
                item("heating", "Heat and AC.", "How is the apartment heated and cooled: central air, window units, radiators? Who controls the thermostat, and who pays for it?"),
            ]),
            ("light", "Light and air", [
                item("sun", "Natural light.", "Open your phone's compass. In the US, south-facing rooms get the most winter sun; north-facing rooms stay darker and cooler."),
                item("airflow", "Air flow.", "Can you open windows on two sides for a cross-breeze? Do the bathroom and kitchen have exhaust fans?"),
                item("blinds", "Blinds.", "Bedrooms and living areas should have blinds or shades that close properly, block light and give privacy."),
                item("condensation", "Windows.", "Do they open, lock and seal? Drafts or condensation on the inside mean higher bills and damp in winter."),
            ]),
            ("kitchen", "Kitchen and bathroom", [
                item("water", "Water pressure and hot water.", "Run the kitchen faucet and the shower for 30 seconds. Does the hot water come through quickly?"),
                item("cooking", "Kitchen.", "Is the stove gas or electric? Check the oven, the fridge size, and whether there's a dishwasher and a garbage disposal."),
                item("benches", "Counter and cabinet space.", "Enough for how you actually cook?"),
                item("laundry", "Laundry.", "In-unit washer and dryer, hookups, or a shared laundry room? If shared, how many machines, and what do they cost?"),
            ]),
            ("space", "Space and storage", [
                item("bedrooms", "Bedroom sizes.", "Will your bed fit with room to walk around it? Use your phone's measuring app if you're unsure."),
                item("wardrobes", "Closets.", "A closet in every bedroom, and a coat closet by the door?"),
                item("storage", "Storage.", "A linen closet, a storage unit or a bike room."),
                item("outdoor", "Outdoor space.", "A balcony or patio, and whether it gets sun."),
            ]),
            ("noise", "Noise and neighborhood", [
                item("street", "Noise.", "Close the windows and listen, then open them. Note traffic, trains, a bar downstairs, a flight path, or footsteps from upstairs."),
                item("shared", "Common areas.", "The state of the lobby, hallways, trash room and mailboxes tells you how the building is looked after."),
                item("transport", "Getting around and parking.", "Walking time to transit and groceries. Is there parking, and what does it cost?"),
            ]),
            ("power", "Phone, internet and power", [
                item("reception", "Cell reception.", "Check the bars in the bedroom and living room, not just at the front door."),
                item("nbn", "Internet.", 'Look up the address on the <a href="https://broadbandmap.fcc.gov/">FCC National Broadband Map</a> to see which providers serve it.'),
                item("points", "Outlets.", "Enough in the living room and bedrooms, and where you'd want a desk and the TV."),
            ]),
            ("security", "Safety and security", [
                item("locks", "Locks.", "Deadbolts on the doors and locks on windows that open."),
                item("entry", "Entry.", "A locked building entry, an intercom or doorman, and lighting on the way in."),
                item("alarms", "Smoke and CO detectors.", "Are they installed and working?"),
            ]),
            ("agent", "Questions to ask the landlord or leasing office", [
                item("lease", "Lease and move-in date.", "How long is the lease, and when is the apartment available?"),
                item("rent", "Move-in costs.", "What are the application fee, security deposit and first month's rent? Is renter's insurance required?"),
                item("pets", "Pets.", "Are pets allowed, and is there pet rent or a pet deposit?"),
                item("works", "Repairs.", "How do I report repairs, and is anything planned?"),
                item("bills", "Utilities.", "Which utilities are included, and which are in my name?"),
            ]),
        ],
        rules='<strong>Renting in the US?</strong> Rules vary by state and city, but every state requires a rental to be fit to live in: working heat, water and plumbing, and no serious hazards. If the building was built before 1978, the landlord must give you a <a href="https://www.epa.gov/lead/lead-based-paint-disclosure-rule-section-1018-title-x">lead-based paint disclosure</a> and the EPA\'s pamphlet before you sign. Check your state\'s limits on security deposits and its rules for smoke and carbon monoxide detectors.',
        place="apartment",
        places="apartments",
        visit="tour",
        tick_verb="check it off in the room",
        ticked_on_spot="checked off on the spot at every tour",
        example_h2="An example: four apartments in one weekend",
        example_intro="Here's a short list for a rental apartment, with its points:",
        application="you can say so in your application",
    ),
    "ca": dict(
        path="/ca/apartment-viewing-checklist/",
        lang="en-CA",
        label="Canada",
        title="Apartment viewing checklist: what to check when viewing a rental · Canada",
        h1="Apartment viewing checklist",
        og_title="Apartment viewing checklist",
        description="What to look for when viewing an apartment in Canada: a checklist from heat, hydro and drafts to laundry and winter parking, plus how to compare apartments afterwards.",
        lead="A showing lasts fifteen minutes, and on a busy weekend you might see five. Check your way through this list at each one, so you don't leave without looking at what matters.",
        form_label="Apartment viewing checklist",
        ticked="checked",
        clear="Clear checks",
        saved="Your checks are saved in this browser only, on this device. Nothing is sent anywhere.",
        sections=[
            ("before", "Before you go", [
                item("dealbreakers", "Decide your deal-breakers.", "Two or three things that rule a place out however good the rest is: no pets, no second bedroom, more than 15 minutes from transit."),
                item("commute", "Check the commute.", "Look up the trip to work or school at the time you'd actually travel, and think about it in January."),
                item("charged", "Charge your phone.", "You'll use it for photos, the flashlight, a compass and checking reception."),
            ]),
            ("first", "Deal-breakers to look for first", [
                item("damp", "Mould and moisture.", "Sniff for a musty smell. Look at ceilings in the bathroom and bedrooms, around window frames, and inside closets on outside walls. Fresh paint on one patch of ceiling can be hiding a stain."),
                item("leaks", "Leaks.", "Open the cabinets under the kitchen and bathroom sinks and look for water marks or a swollen base."),
                item("pests", "Pests.", "Droppings in the back of cabinets, cockroaches, signs of bedbugs on mattress seams or baseboards, or traps left behind."),
                item("heating", "Heat.", "What kind is it: baseboard, radiators or forced air? Who controls the thermostat? A place that's freezing in January is hard to fix with a space heater."),
                item("basement", "Basement suites.", "Is it a legal unit? Check the ceiling height, and that the bedroom has a window big enough to get out of in a fire."),
            ]),
            ("light", "Light and winter", [
                item("sun", "Natural light.", "Open your phone's compass. In Canada, south-facing rooms get the most winter sun; north-facing rooms stay darker and colder."),
                item("glazing", "Windows and drafts.", "Do the windows close, lock and seal? Feel for drafts round the frames and the door. Frost or condensation on the inside means higher bills and damp."),
                item("airflow", "Air flow and AC.", "Do the bathroom and kitchen have exhaust fans? Is there air conditioning for the summer?"),
                item("blinds", "Blinds.", "Bedrooms and living areas should have blinds that close properly, block light and give privacy."),
            ]),
            ("kitchen", "Kitchen and bathroom", [
                item("water", "Water pressure and hot water.", "Run the kitchen faucet and the shower for 30 seconds. Does the hot water come through quickly?"),
                item("cooking", "Kitchen.", "Is the stove gas or electric? Check the oven, the fridge size, and whether there's a dishwasher."),
                item("benches", "Counter and cabinet space.", "Enough for how you actually cook?"),
                item("laundry", "Laundry.", "In-suite washer and dryer, or a shared laundry room? If shared, how many machines, and are they coin or card?"),
            ]),
            ("space", "Space and storage", [
                item("bedrooms", "Bedroom sizes.", "Will your bed fit with room to walk around it? Use your phone's measuring app if you're unsure."),
                item("wardrobes", "Closets.", "A closet in every bedroom, and a front closet for winter coats and boots?"),
                item("storage", "Storage.", "A storage locker or bike room for bikes, tires and suitcases."),
                item("outdoor", "Outdoor space.", "A balcony or patio, and whether it gets sun."),
            ]),
            ("noise", "Noise and neighbourhood", [
                item("street", "Noise.", "Close the windows and listen, then open them. Note traffic, streetcars, trains, a bar downstairs, or footsteps from upstairs."),
                item("shared", "Common areas.", "The state of the lobby, hallways, garbage room and mailboxes tells you how the building is looked after."),
                item("transport", "Getting around and parking.", "Walking time to transit and groceries. Is there parking, is it indoor or plugged in for winter, and who clears the snow?"),
            ]),
            ("power", "Phone, internet and power", [
                item("reception", "Cell reception.", "Check the bars in the bedroom and living room, not just at the front door."),
                item("nbn", "Internet.", "Check which providers serve the address, and whether it has fibre."),
                item("points", "Outlets.", "Enough in the living room and bedrooms, and where you'd want a desk and the TV."),
            ]),
            ("security", "Safety and security", [
                item("locks", "Locks.", "Deadbolts on the doors and locks on windows that open."),
                item("entry", "Entry.", "A locked building entry, a buzzer, and lighting on the way in."),
                item("alarms", "Smoke and CO alarms.", "Are they installed and working?"),
            ]),
            ("agent", "Questions to ask the landlord or property manager", [
                item("lease", "Lease and move-in date.", "How long is the lease, and when is the apartment available?"),
                item("rent", "Deposit and insurance.", "What deposit do you need, and is tenant insurance required?"),
                item("pets", "Pets.", "Are pets allowed?"),
                item("works", "Repairs.", "How do I report repairs, and is anything planned?"),
                item("bills", "Utilities.", "Are heat, hydro and water included in the rent, or extra?"),
            ]),
        ],
        rules='<strong>Renting in Canada?</strong> The rules are set by each province. In Ontario, a landlord can ask for a rent deposit of no more than one month\'s rent, used for your last month, and no damage deposit; a landlord who supplies heat must keep it at 20&nbsp;°C or more from 1 September to 15 June. In British Columbia, a security deposit is capped at half a month\'s rent, plus up to half a month for a pet. In Quebec, a landlord generally can\'t ask for a deposit. See <a href="https://www.cmhc-schl.gc.ca/consumers/renting-a-home">CMHC: renting a home</a>, or your province\'s tenancy board: Ontario\'s Landlord and Tenant Board, BC\'s Residential Tenancy Branch or Quebec\'s Tribunal administratif du logement.',
        place="apartment",
        places="apartments",
        visit="showing",
        tick_verb="check it off in the room",
        ticked_on_spot="checked off on the spot at every showing",
        example_h2="An example: four apartments in one weekend",
        example_intro="Here's a short list for a rental apartment, with its points:",
        application="you can say so in your application",
    ),
}


# Common questions, shown at the end of each page and repeated as FAQPage structured data.
# Short, self-contained answers, so search engines and AI assistants can quote them as they are.
def compare_answer(place, places, visit):
    return (f"Give each thing you care about points for how much it matters, mark the deal-breakers, then score every {place} "
            f"against the same list straight after each {visit}. Add up the points and rule out any {place} that fails a deal-breaker. "
            f"This is a weighted decision matrix; Toprise does it on your iPhone, so the {places} rank themselves as you go.")

FAQS = {
    "au": [
        ("What should I look for at a rental inspection?",
         "Check the deal-breakers first: damp and mould, leaks, pests, and heating and cooling that work. Then look at natural light, "
         "water pressure and hot water, storage, street noise, phone reception and the nbn connection. The checklist above has {n} items in {g} groups."),
        ("How long does an open for inspection last?",
         "Usually about 15 minutes, often with other people looking at the same time. Decide your two or three deal-breakers before you go, "
         "so you check those first."),
        ("What questions should I ask the agent at an inspection?",
         "Ask how long the lease is and when you can move in, whether the advertised rent is the rent, how much the bond is and when you'll get "
         "the condition report, whether pets are allowed, whether repairs are planned, and which bills will be in your name."),
        ("What are the minimum standards for a rental in Victoria?",
         "A Victorian rental must have an energy-efficient fixed heater in the main living area, deadlocks on external entry doors, latches on "
         "windows that open, curtains or blinds in bedrooms and living areas, and no mould or damp caused by the building. From 1 March 2027, "
         "new leases also need efficient cooling in the main living area and ceiling insulation. Consumer Affairs Victoria has the full list."),
        ("How do I compare rentals after inspecting them?", None),
    ],
    "gb": [
        ("What should I check when viewing a flat?",
         "Check the deal-breakers first: damp and mould, leaks, pests, and the heating and boiler. Then look at natural light, the energy "
         "rating (EPC), windows and condensation, water pressure, broadband speed and the council tax band. The checklist above has {n} items in {g} groups."),
        ("What questions should I ask the letting agent at a viewing?",
         "Ask when you can move in, whether the rent is fixed at the advertised price, how much the deposit is and which scheme will protect it, "
         "whether pets are allowed, to see the gas safety certificate and the electrical report, and which bills and council tax band apply."),
        ("What safety certificates must a landlord have in England?",
         "A gas safety certificate renewed every year, an electrical safety report (EICR) at least every five years, and an energy rating (EPC) "
         "of E or above. There must also be a smoke alarm on every storey and a carbon monoxide alarm in any room with a fixed fuel-burning appliance, such as a boiler."),
        ("Can a landlord in England ask for more than the advertised rent?",
         "No. Under the Renters' Rights Act, landlords and letting agents can't accept offers above the advertised rent, and can ask for no more "
         "than one month's rent in advance. Scotland, Wales and Northern Ireland have their own rules."),
        ("How do I compare flats after viewing them?", None),
    ],
    "us": [
        ("What should I look for when touring an apartment?",
         "Check the deal-breakers first: mold and moisture, leaks, pests such as roaches and bedbugs, and how the apartment is heated and cooled. "
         "Then look at natural light, water pressure, laundry, closets, noise, parking, cell reception and which internet providers serve the address. "
         "The checklist above has {n} items in {g} groups."),
        ("What questions should I ask the landlord or leasing office?",
         "Ask how long the lease is and when the apartment is available, what the application fee, security deposit and first month's rent come to, "
         "whether renter's insurance is required, whether pets are allowed and at what cost, how repairs are reported, and which utilities are included."),
        ("What move-in costs should I expect for an apartment?",
         "Usually an application fee, a security deposit and the first month's rent, and sometimes a pet deposit or pet rent and renter's insurance. "
         "Limits on security deposits vary by state."),
        ("What must a landlord disclose before I sign a lease?",
         "If the building was built before 1978, federal law requires a lead-based paint disclosure and the EPA's lead pamphlet before you sign. "
         "Other required disclosures vary by state and city."),
        ("How do I compare apartments after touring them?", None),
    ],
    "ca": [
        ("What should I look for when viewing an apartment in Canada?",
         "Check the deal-breakers first: mould and moisture, leaks, pests, the heating, and whether a basement suite is a legal unit. Then look at "
         "drafty windows, laundry, closets for winter coats, noise, parking and snow clearing, cell reception and internet. "
         "The checklist above has {n} items in {g} groups."),
        ("What should I ask the landlord before renting?",
         "Ask whether heat, hydro and water are included in the rent, how long the lease is and when the apartment is available, what deposit "
         "is needed, whether tenant insurance is required, whether pets are allowed, and how repairs are reported."),
        ("How much deposit can a landlord ask for in Canada?",
         "It depends on the province. In Ontario, a landlord can ask for a rent deposit of no more than one month's rent, used for your last month, "
         "and no damage deposit. In British Columbia, a security deposit is capped at half a month's rent, plus up to half a month for a pet. "
         "In Quebec, a landlord generally can't ask for a deposit."),
        ("How warm must a landlord keep a rental in Ontario?",
         "Where the landlord supplies heat, Ontario's provincial standard is at least 20 °C from 1 September to 15 June. Some cities set a "
         "higher minimum or a longer period, so check your city's bylaw."),
        ("How do I compare apartments after viewing them?", None),
    ],
}


def checklist(c):
    out = []
    total = 0
    for key, heading, items in c["sections"]:
        out.append(f'      <section class="checklist-section" aria-labelledby="h-{key}">')
        out.append(f'        <h2 id="h-{key}">{escape(heading, quote=False)} <span class="section-count" aria-hidden="true"></span></h2>')
        out.append("        <ul>")
        for name, title, body in items:
            total += 1
            out.append(f'          <li><label><input type="checkbox" name="{name}"><span><strong>{escape(title, quote=False)}</strong> {body}</span></label></li>')
        out.append("        </ul>")
        out.append("      </section>")
    return "\n".join(out), total


def faq(code, total):
    c = COUNTRIES[code]
    fill = lambda a: a.replace("{n}", str(total)).replace("{g}", str(len(c["sections"])))
    pairs = [(q, fill(a) if a else compare_answer(c["place"], c["places"], c["visit"])) for q, a in FAQS[code]]
    html = "\n".join(f"    <h3>{escape(q, quote=False)}</h3>\n    <p>{escape(a, quote=False)}</p>" for q, a in pairs)
    data = json.dumps({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "inLanguage": c["lang"],
        "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in pairs],
    }, ensure_ascii=False, indent=2)
    return html, "\n".join("  " + line for line in data.splitlines())


def add_to_toprise(c):
    """The page's full list for the app, and the button that sends it (design 5 Dec 2026). Hidden until the
    add.toprise.app site is live; the button's link is set by checklist.js."""
    if "app_list" not in c:
        return ""
    data = json.dumps(c["app_list"], ensure_ascii=False).replace("</", "<\\/")
    return (
        f'    <script type="application/json" id="toprise-list">{data}</script>\n'
        f'    <p class="add-to-toprise" hidden><a data-add-to-toprise href="https://add.toprise.app/" data-umami-event="Add to Toprise" data-umami-event-list="{c["app_list"]["id"]}">Add to Toprise</a> '
        f'<span>Toprise adds points and must-haves, then ranks each place you see.</span></p>\n'
    )


def page(code):
    c = COUNTRIES[code]
    url = SITE + c["path"]
    sections, total = checklist(c)
    faq_html, faq_data = faq(code, total)
    alternates = "\n".join(
        f'  <link rel="alternate" hreflang="{COUNTRIES[k]["lang"]}" href="{SITE}{COUNTRIES[k]["path"]}">' for k in ORDER
    ) + f'\n  <link rel="alternate" hreflang="x-default" href="{SITE}{COUNTRIES["au"]["path"]}">'
    regions = "".join(
        f'<a href="{COUNTRIES[k]["path"]}" hreflang="{COUNTRIES[k]["lang"]}"' + (' aria-current="page"' if k == code else "") + f'>{COUNTRIES[k]["label"]}</a>'
        for k in ORDER
    )
    badge = lambda place: (
        f'    <p class="get-app"><a class="store-badge" data-umami-event="App Store badge" data-umami-event-place="{place}" href="{BADGE_HREF}"><img src="/img/app-store-badge-black.svg" data-dark="/img/app-store-badge-white.svg" width="144" height="48" alt="Download on the App Store"></a></p>\n'
        f'    <p class="not-in-store" hidden><strong>Not yet available in your country.</strong> {STORE_NOTE}</p>'
    )
    d = escape(c["description"])
    return f"""<!DOCTYPE html>
<!-- Generated by scripts/build-checklists.py: edit the text there, not here. -->
<html lang="{c['lang']}" data-region="{code}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{escape(c['title'], quote=False)} · Toprise</title>
  <meta name="description" content="{d}">
  <meta name="apple-itunes-app" content="app-id=6840506808">
  <link rel="canonical" href="{url}">
{alternates}
  <script type="application/ld+json">
  {{
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": "{c['og_title']}",
    "description": "{d}",
    "inLanguage": "{c['lang']}",
    "datePublished": "{'2026-11-30' if code == 'au' else '2026-12-04'}",
    "dateModified": "2026-12-05",
    "image": "https://toprise.app/og.png",
    "mainEntityOfPage": "{url}",
    "isPartOf": {{ "@id": "https://toprise.app/#website" }},
    "about": {{ "@id": "https://toprise.app/#app" }}
  }}
  </script>
  <script type="application/ld+json">
{faq_data}
  </script>
  <link rel="icon" type="image/png" href="/favicon.png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <meta name="theme-color" content="#0E5A44">
  <meta property="og:type" content="article">
  <meta property="og:url" content="{url}">
  <meta property="og:site_name" content="Toprise">
  <meta property="og:locale" content="{c['lang'].replace('-', '_')}">
  <meta property="og:title" content="{c['og_title']}">
  <meta property="og:description" content="{d}">
  <meta property="og:image" content="https://toprise.app/og.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Toprise ranking rental {c['places']} with Park Road in the lead">
  <meta name="twitter:card" content="summary_large_image">
  <script src="/theme.js"></script>
  <script src="/checklist.js" defer></script>
  <script src="/store.js" defer></script>
  <link rel="stylesheet" href="{CSS}">
  <script defer src="https://cloud.umami.is/script.js" data-website-id="0ca0a5d1-dd88-4d46-a5ea-1b077ea2be54" data-domains="toprise.app"></script>
</head>
<body class="guide">
  <header>
    <div class="wrap">
      <a class="brand" href="/"><img src="/icon.png" alt="">Toprise</a>
      <nav>
        <a href="/support/">Support</a>
        <a href="/privacy/">Privacy</a>
      </nav>
      <button type="button" class="theme-toggle" aria-label="Switch theme" hidden>
        <svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>
        <svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>
      </button>
    </div>
  </header>

  <main class="wrap">
    <h1>{c['h1']}</h1>
    <p class="lead">{c['lead']}</p>

    <form class="checklist" id="checklist" data-key="{c['path'].strip('/').replace('/', '-')}" aria-label="{c['form_label']}">
{sections}
      <div class="checklist-bar">
        <p class="checklist-progress" aria-live="polite"><span data-done>0</span> of {total} {c['ticked']}</p>
        <button type="reset" class="checklist-clear">{c['clear']}</button>
      </div>
      <p class="checklist-note">{c['saved']}</p>
    </form>
{add_to_toprise(c)}
    <p class="note">{c['rules']}</p>

    <h2>Do the same at every {c['place']}, with Toprise</h2>
    <p>A list on paper works for one {c['visit']}. By the fifth, you won't remember which place had the damp and which had the sunny bedroom. Toprise keeps the same list for every {c['place']} you visit: {c['tick_verb']}, hold an item to record a voice note, or add a photo, and the places rank themselves as you go.</p>
    <p>It's free, needs no account, and works offline, so nothing about where you're thinking of living leaves your phone.</p>
{badge('checklist-cta')}

    <h2>How to weigh it all</h2>
    <p>A checklist tells you what to look at. It doesn't tell you which place wins, because some things matter far more to you than others. Give each item points for how much it matters, then add them up:</p>
    <ul>
      <li><strong>Things you want</strong> get positive points. Start everything at 5, then raise what matters most and lower the nice-to-haves.</li>
      <li><strong>Drawbacks</strong> get negative points, so a noisy street or a long walk costs a place something instead of being forgotten.</li>
      <li><strong>Deal-breakers</strong> aren't points at all. One wrong answer rules the place out, whatever else it scores.</li>
      <li><strong>Count something double</strong> when a place is exceptional on it: one flooded with afternoon sun deserves more than one that's merely bright.</li>
    </ul>
    <p>This is a weighted decision matrix. It turns "I think I liked the second one" into a score you can compare.</p>

    <h2>{c['example_h2']}</h2>
    <p>{c['example_intro']}</p>
    <ul class="weights">
      <li>Near a train station: +5, <strong>must have</strong></li>
      <li>Natural light: +5</li>
      <li>Second bedroom: +3</li>
      <li>Pets allowed: +3</li>
      <li>Balcony: +2</li>
      <li>Noisy street: −3</li>
      <li>Damp: −5, <strong>must avoid</strong></li>
    </ul>
    <p>At Park Road the light was outstanding, so Natural light got a Strong yes (+10), and everything else wanted was there. No damp, quiet street: 23 points.</p>

    <figure class="phone"><img src="/img/scoring.webp" data-dark="/img/scoring-dark.webp" width="320" height="696" loading="lazy" alt="Toprise scoring the rental {c['place']} Park Road: 23 points, 7 of 7 answered, leads by 8. Near a train station Yes, Natural light Strong yes, Second bedroom, Balcony and Pets allowed Yes, Damp and Noisy street No."></figure>

    <p>Hill View scored 18, but it had damp. That's a must avoid, so it's out, however well it did on the rest.</p>

    <figure class="phone"><img src="/img/out.webp" data-dark="/img/out-dark.webp" width="320" height="696" loading="lazy" alt="The rental {c['place']} Hill View, out of the running: Damp is a Must avoid and was answered Yes, so its score of 18 is struck through."></figure>

    <p>Side by side, Park Road leads Station Street by 8 points. Station Street is closer to the train, but it has no second bedroom or balcony, and the street is noisy. Now you know why you prefer it, and {c['application']}.</p>

    <figure class="phone"><img src="/img/compare.webp" data-dark="/img/compare-dark.webp" width="320" height="696" loading="lazy" alt="Compare: Park Road 1st with 23 points, Station Street 2nd with 15, Elm Court 3rd with 13, and Hill View out. Underneath: Why Park Road leads Station Street by 8 points."></figure>

    <p>That's the whole idea of Toprise: your list, {c['ticked_on_spot']}, with the best place rising to the top.</p>

    <h2 id="questions">Common questions</h2>
{faq_html}

{badge('checklist-end')}
  </main>

  <footer>
    <div class="wrap">
      <span>Made with ❤️ in Melbourne</span>
      <a href="/">Home</a>
      <a href="/support/">Support</a>
      <a href="/privacy/">Privacy policy</a>
    </div>
  </footer>
</body>
</html>
"""


if __name__ == "__main__":
    for code in ORDER:
        target = ROOT / COUNTRIES[code]["path"].strip("/") / "index.html"
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(page(code))
        print(target.relative_to(ROOT))
